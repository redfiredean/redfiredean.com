"use server";

import { asc, desc, eq, min } from "drizzle-orm";
import { updateTag } from "next/cache";
import { cookies } from "next/headers";
import { after } from "next/server";
import { redirect } from "next/navigation";
import { challenges, db, games, reviews, settings, videos } from "@/db";
import { requireAdmin } from "@/lib/admin";
import {
  createSessionToken,
  passwordMatches,
  SESSION_COOKIE,
  SESSION_DAYS,
} from "@/lib/auth";
import { CONTENT_TAG } from "@/lib/content";
import { cleanText, parseYouTubeId, slugify, todayISO } from "@/lib/format";
import { TEXT_GROUPS } from "@/lib/site";
import { SITE } from "@/lib/sites";
import { pingIndexNow } from "@/lib/indexnow";
import { changed, changedPaths, runSync } from "@/lib/sync";

/** Refresh every public page, and tell Bing which ones changed. */
function published(...paths: string[]) {
  updateTag(CONTENT_TAG);
  after(() => pingIndexNow([...paths, "/", "/llms.txt"]));
}

export type FormState = { ok?: boolean; error?: string; message?: string } | null;

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const strOrNull = (fd: FormData, k: string) => str(fd, k) || null;

/* ---------------------------------------------------------------- login */

const LOCK_AFTER = 10;
const LOCK_WINDOW_MS = 15 * 60 * 1000;

async function loginFailures(): Promise<{ count: number; since: number }> {
  const [row] = await db.select().from(settings).where(eq(settings.key, "_login.fails"));
  const [count, since] = (row?.value ?? "0:0").split(":").map(Number);
  if (Date.now() - since > LOCK_WINDOW_MS) return { count: 0, since: Date.now() };
  return { count, since };
}

async function recordFailure(prev: { count: number; since: number }) {
  const value = `${prev.count + 1}:${prev.count === 0 ? Date.now() : prev.since}`;
  await db
    .insert(settings)
    .values({ key: "_login.fails", value })
    .onConflictDoUpdate({ target: settings.key, set: { value } });
}

export async function login(_: FormState, fd: FormData): Promise<FormState> {
  const fails = await loginFailures();
  if (fails.count >= LOCK_AFTER) {
    return { error: "Too many tries. Wait 15 minutes and try again." };
  }
  if (!(await passwordMatches(str(fd, "password")))) {
    await recordFailure(fails);
    await new Promise((r) => setTimeout(r, 600));
    return { error: "That's not the password. Try again." };
  }
  await db.delete(settings).where(eq(settings.key, "_login.fails"));
  (await cookies()).set(SESSION_COOKIE, await createSessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
  redirect("/admin");
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/admin/login");
}

/* ------------------------------------------------- shared list actions */

const TABLES = { games, videos, reviews, challenges } as const;
export type Kind = keyof typeof TABLES;
const LIST_PATH: Record<Kind, string> = { games: "/games", videos: "/content", reviews: "/reviews", challenges: "/challenges" };

function orderFor(kind: Kind) {
  if (kind === "videos") return [asc(videos.position), desc(videos.publishedAt)];
  const t = TABLES[kind];
  return [asc(t.position), desc(t.id)];
}

export async function toggleVisible(kind: Kind, id: number) {
  await requireAdmin();
  const t = TABLES[kind];
  const [row] = await db.select({ visible: t.visible }).from(t).where(eq(t.id, id));
  if (!row) return;
  await db.update(t).set({ visible: !row.visible }).where(eq(t.id, id));
  published(LIST_PATH[kind]);
}

/**
 * Saves a dragged order. The client sends every id in its new order; ids it
 * didn't know about (a row synced in while Dean was dragging) keep their
 * relative order after the ones he placed, and unknown ids are ignored.
 * Returns false when nothing could be saved, so the list snaps back.
 */
export async function reorder(kind: Kind, orderedIds: number[]): Promise<boolean> {
  await requireAdmin();
  const t = TABLES[kind];
  const rows = await db
    .select({ id: t.id })
    .from(t)
    .orderBy(...orderFor(kind));
  const known = new Set(rows.map((r) => r.id));
  const placed = orderedIds.filter((id) => known.has(id));
  if (!placed.length) return false;
  const placedSet = new Set(placed);
  const ids = [...placed, ...rows.map((r) => r.id).filter((id) => !placedSet.has(id))];
  await Promise.all(ids.map((rid, pos) => db.update(t).set({ position: pos }).where(eq(t.id, rid))));
  published(LIST_PATH[kind]);
  return true;
}

async function topPosition(kind: Kind) {
  const t = TABLES[kind];
  const [row] = await db.select({ p: min(t.position) }).from(t);
  return (row?.p ?? 0) - 1;
}

/* --------------------------------------------------------------- games */

async function uniqueSlug(
  table: typeof games | typeof reviews | typeof challenges,
  base: string,
  selfId?: number,
): Promise<string> {
  let slug = base;
  for (let i = 2; ; i++) {
    const [hit] = await db.select({ id: table.id }).from(table).where(eq(table.slug, slug));
    if (!hit || hit.id === selfId) return slug;
    slug = `${base}-${i}`;
  }
}

function gameFields(fd: FormData) {
  const platforms = fd.getAll("platforms").map(String).filter(Boolean);
  return {
    title: str(fd, "title"),
    description: str(fd, "description"),
    platforms: platforms.length ? platforms : ["Browser"],
    releaseDate: strOrNull(fd, "releaseDate"),
    playUrl: strOrNull(fd, "playUrl"),
    coverUrl: strOrNull(fd, "coverUrl"),
    visible: fd.get("visible") === "on",
  };
}

export async function saveGame(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const id = Number(fd.get("id"));
  const fields = gameFields(fd);
  if (!fields.title) return { error: "Your game needs a name." };
  const [row] = await db
    .update(games)
    .set({ ...fields, updatedAt: new Date() })
    .where(eq(games.id, id))
    .returning({ slug: games.slug });
  published("/games", ...(row ? [`/games/${row.slug}`] : []));
  return { ok: true, message: "Saved!" };
}

export async function createGame(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const fields = gameFields(fd);
  if (!fields.title) return { error: "Your game needs a name." };
  const slug = await uniqueSlug(games, slugify(fields.title));
  await db.insert(games).values({
    ...fields,
    releaseDate: fields.releaseDate ?? todayISO(),
    slug,
    position: await topPosition("games"),
  });
  published("/games", `/games/${slug}`);
  redirect("/admin/games");
}

export async function deleteGame(id: number) {
  await requireAdmin();
  // Only hand-added games can be deleted. GitHub ones would just come back
  // on the next sync, so for those, hiding is the real "delete".
  const [row] = await db.select({ repo: games.repo }).from(games).where(eq(games.id, id));
  if (!row || row.repo) return;
  await db.delete(games).where(eq(games.id, id));
  published("/games");
  redirect("/admin/games");
}

/* -------------------------------------------------------------- videos */

/** A shelf key from the form, if it's one this site has. */
function shelfFrom(fd: FormData): string | null {
  const v = str(fd, "shelf");
  return SITE.shelves.some((s) => s.key === v) ? v : null;
}

export async function saveVideo(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const id = Number(fd.get("id"));
  const title = cleanText(str(fd, "title"));
  if (!title) return { error: "The video needs a title." };
  await db
    .update(videos)
    .set({
      title,
      description: cleanText(str(fd, "description")),
      visible: fd.get("visible") === "on",
      ...(SITE.shelves.length ? { shelf: shelfFrom(fd) } : {}),
    })
    .where(eq(videos.id, id));
  published("/content");
  return { ok: true, message: "Saved!" };
}

export async function addVideo(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const youtubeId = parseYouTubeId(str(fd, "url"));
  if (!youtubeId) return { error: "That doesn't look like a YouTube link." };
  const [hit] = await db.select({ id: videos.id }).from(videos).where(eq(videos.youtubeId, youtubeId));
  if (hit) return { error: "That video is already on your site." };

  const isShort = str(fd, "url").includes("/shorts/");
  let title = "New video";
  try {
    const res = await fetch(
      `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${youtubeId}`)}`,
      { cache: "no-store" },
    );
    if (res.ok) title = cleanText(((await res.json()) as { title?: string }).title ?? "") || title;
    else return { error: "YouTube couldn't find that video. Is it public?" };
  } catch {
    /* keep the placeholder title; it can be renamed in the admin */
  }
  await db.insert(videos).values({
    youtubeId,
    title,
    isShort,
    shelf: shelfFrom(fd),
    publishedAt: new Date(),
    position: await topPosition("videos"),
  });
  published("/content", `/content/${youtubeId}`);
  return { ok: true, message: `Added “${title}”` };
}

/* ------------------------------------------------------------- reviews */

function reviewFields(fd: FormData) {
  const rating = Math.min(5, Math.max(0.5, Number(fd.get("rating")) || 0));
  return {
    gameTitle: str(fd, "gameTitle"),
    gameDescription: str(fd, "gameDescription"),
    platform: str(fd, "platform"),
    rating,
    body: str(fd, "body"),
    coverUrl: strOrNull(fd, "coverUrl"),
    visible: fd.get("visible") === "on",
  };
}

function reviewProblem(f: ReturnType<typeof reviewFields>): string | null {
  if (!f.gameTitle) return "Which game is this review for?";
  if (!f.body) return "Write your review first.";
  return null;
}

export async function createReview(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const fields = reviewFields(fd);
  const problem = reviewProblem(fields);
  if (problem) return { error: problem };
  const slug = await uniqueSlug(reviews, slugify(fields.gameTitle));
  await db.insert(reviews).values({
    ...fields,
    slug,
    publishedAt: todayISO(),
    position: await topPosition("reviews"),
  });
  published("/reviews", `/reviews/${slug}`);
  redirect("/admin/reviews");
}

export async function saveReview(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const id = Number(fd.get("id"));
  const fields = reviewFields(fd);
  const problem = reviewProblem(fields);
  if (problem) return { error: problem };
  const [row] = await db
    .update(reviews)
    .set({ ...fields, updatedAt: new Date() })
    .where(eq(reviews.id, id))
    .returning({ slug: reviews.slug });
  published("/reviews", ...(row ? [`/reviews/${row.slug}`] : []));
  return { ok: true, message: "Saved!" };
}

export async function deleteReview(id: number) {
  await requireAdmin();
  await db.delete(reviews).where(eq(reviews.id, id));
  published("/reviews");
  redirect("/admin/reviews");
}

/* ---------------------------------------------------------- challenges */

/** An ordered list field (steps, rules): one form value per item, blanks dropped. */
const listFrom = (fd: FormData, k: string) =>
  fd
    .getAll(k)
    .map((v) => cleanText(String(v)))
    .filter(Boolean);

function challengeFields(fd: FormData) {
  return {
    title: cleanText(str(fd, "title")),
    description: cleanText(str(fd, "description")),
    coverUrl: strOrNull(fd, "coverUrl"),
    resultVideo: parseYouTubeId(str(fd, "resultVideo")),
    resultShort: fd.get("resultVideoShort") === "1",
    howtoVideo: parseYouTubeId(str(fd, "howtoVideo")),
    howtoShort: fd.get("howtoVideoShort") === "1",
    steps: listFrom(fd, "steps"),
    rules: listFrom(fd, "rules"),
    visible: fd.get("visible") === "on",
  };
}

function challengeProblem(f: ReturnType<typeof challengeFields>): string | null {
  if (!f.title) return "Give your trick shot a name.";
  return null;
}

export async function createChallenge(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const fields = challengeFields(fd);
  const problem = challengeProblem(fields);
  if (problem) return { error: problem };
  const slug = await uniqueSlug(challenges, slugify(fields.title));
  await db.insert(challenges).values({
    ...fields,
    slug,
    publishedAt: todayISO(),
    position: await topPosition("challenges"),
  });
  published("/challenges", `/challenges/${slug}`);
  redirect("/admin/challenges");
}

export async function saveChallenge(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const id = Number(fd.get("id"));
  const fields = challengeFields(fd);
  const problem = challengeProblem(fields);
  if (problem) return { error: problem };
  const [row] = await db
    .update(challenges)
    .set({ ...fields, updatedAt: new Date() })
    .where(eq(challenges.id, id))
    .returning({ slug: challenges.slug });
  published("/challenges", ...(row ? [`/challenges/${row.slug}`] : []));
  return { ok: true, message: "Saved!" };
}

export async function deleteChallenge(id: number) {
  await requireAdmin();
  await db.delete(challenges).where(eq(challenges.id, id));
  published("/challenges");
  redirect("/admin/challenges");
}

/* --------------------------------------------------------------- words */

const EDITABLE_KEYS = new Set(TEXT_GROUPS.flatMap((g) => g.fields.map((f) => f.key)));

export async function saveWords(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const entries = [...fd.entries()]
    .filter(([k]) => EDITABLE_KEYS.has(k))
    .map(([key, v]) => ({ key, value: String(v).trim() }));
  for (const e of entries) {
    await db
      .insert(settings)
      .values(e)
      .onConflictDoUpdate({ target: settings.key, set: { value: e.value } });
  }
  published("/about", ...SITE.nav);
  return { ok: true, message: "Saved!" };
}

/* ---------------------------------------------------------------- sync */

export async function syncNow(): Promise<FormState> {
  await requireAdmin();
  const r = await runSync({ force: true });
  if (!r.ran) return { message: "Already checking. Try again in a few seconds." };
  if (changed(r)) {
    updateTag(CONTENT_TAG);
    after(() => pingIndexNow(changedPaths(r)));
  }
  if (r.errors.length) return { error: `Something went wrong: ${r.errors.join(", ")}` };
  const parts = [];
  if (r.newGames) parts.push(`${r.newGames} new game${r.newGames > 1 ? "s" : ""}`);
  if (r.newVideos) parts.push(`${r.newVideos} new video${r.newVideos > 1 ? "s" : ""}`);
  if (r.updatedGames) parts.push(`${r.updatedGames} game${r.updatedGames > 1 ? "s" : ""} updated`);
  if (r.updatedVideos) parts.push(`${r.updatedVideos} video${r.updatedVideos > 1 ? "s" : ""} sorted onto a shelf`);
  return { ok: true, message: parts.length ? `Found ${parts.join(" and ")}!` : "All caught up. Nothing new." };
}
