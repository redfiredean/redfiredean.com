import "server-only";
import { eq, min, sql } from "drizzle-orm";
import { db, games, settings, videos } from "@/db";
import { cleanText, slugify, titleFromRepo } from "./format";
import { GITHUB_USER, PLATFORMS, SITE_REPO, YOUTUBE_CHANNEL_ID } from "./site";
import { SITE } from "./sites";

/**
 * Pulls new games from Dean's GitHub and new videos from the kid's YouTube
 * feed. On a site with shelves (Devon's), each shelf's playlist feed is read
 * too, which adds its videos and files them on that shelf.
 *
 * Insert-only by design: once a row exists, the admin owns it and the sync
 * never overwrites Dean's edits. Two narrow exceptions, both "fill a blank":
 *  - a repo that gains GitHub Pages later gets its play link filled in;
 *  - a repo that gains a `redfire.json` later (the /publish-game skill adds
 *    one) has the manifest applied and is switched on, but only if Dean has
 *    never touched that row in the admin.
 *
 * Throttled through the database so concurrent visitors trigger one run.
 */

const THROTTLE_MS = 60_000;
const UA = `${SITE.domain}-sync`;

type Repo = {
  name: string;
  fork: boolean;
  archived: boolean;
  has_pages: boolean;
  html_url: string;
  description: string | null;
  default_branch: string;
  created_at: string;
};

type Manifest = {
  title?: string;
  description?: string;
  platforms?: string[] | string;
  platform?: string;
  releaseDate?: string;
  cover?: string;
  playUrl?: string;
  hidden?: boolean;
};

export type SyncResult = {
  ran: boolean;
  newGames: number;
  newVideos: number;
  updatedGames: number;
  /** Videos filed onto a shelf from a playlist. */
  updatedVideos: number;
  errors: string[];
  /** Public pages that appeared or changed, for IndexNow. */
  paths: string[];
};

async function getSetting(key: string): Promise<string | null> {
  const [row] = await db.select().from(settings).where(eq(settings.key, key));
  return row?.value ?? null;
}

async function setSetting(key: string, value: string) {
  await db
    .insert(settings)
    .values({ key, value })
    .onConflictDoUpdate({ target: settings.key, set: { value } });
}

/** Atomically claims the sync slot. Returns false if another run is recent. */
async function claimSlot(force: boolean): Promise<boolean> {
  const now = Date.now();
  await db.insert(settings).values({ key: "_sync.at", value: "0" }).onConflictDoNothing();
  const cutoff = String(now - (force ? 5_000 : THROTTLE_MS));
  const claimed = await db
    .update(settings)
    .set({ value: String(now) })
    .where(sql`${settings.key} = '_sync.at' and ${settings.value}::bigint < ${cutoff}::bigint`)
    .returning();
  return claimed.length > 0;
}

async function nextTopPosition(table: typeof games | typeof videos): Promise<number> {
  const [row] = await db.select({ p: min(table.position) }).from(table);
  return (row?.p ?? 0) - 1;
}

async function uniqueGameSlug(base: string): Promise<string> {
  let slug = base;
  for (let i = 2; ; i++) {
    const [hit] = await db.select({ id: games.id }).from(games).where(eq(games.slug, slug));
    if (!hit) return slug;
    slug = `${base}-${i}`;
  }
}

function pagesUrl(repo: string) {
  return `https://${GITHUB_USER}.github.io/${repo}/`;
}

async function fetchManifest(repo: Repo): Promise<Manifest | null> {
  const url = `https://raw.githubusercontent.com/${GITHUB_USER}/${repo.name}/${repo.default_branch}/redfire.json`;
  const res = await fetch(url, { headers: { "User-Agent": UA }, cache: "no-store" });
  if (!res.ok) return null;
  try {
    return (await res.json()) as Manifest;
  } catch {
    return null;
  }
}

function normalizePlatforms(m: Manifest): string[] {
  const raw = Array.isArray(m.platforms) ? m.platforms : [m.platforms ?? m.platform ?? "Browser"];
  const out = raw
    .filter((p): p is string => typeof p === "string" && p.trim().length > 0)
    .map((p) => {
      const hit = PLATFORMS.find((known) => known.toLowerCase() === p.trim().toLowerCase());
      if (hit) return hit;
      if (/^(ios|iphone|ipad)$/i.test(p.trim())) return "iPhone & iPad";
      if (/^(web|html)$/i.test(p.trim())) return "Browser";
      return p.trim();
    });
  return out.length ? out : ["Browser"];
}

function manifestFields(repo: Repo, m: Manifest) {
  const playUrl = m.playUrl ?? (repo.has_pages ? pagesUrl(repo.name) : null);
  let coverUrl: string | null = null;
  if (m.cover) {
    coverUrl = /^https?:\/\//.test(m.cover)
      ? m.cover
      : `https://raw.githubusercontent.com/${GITHUB_USER}/${repo.name}/${repo.default_branch}/${m.cover.replace(/^\.?\//, "")}`;
  }
  return {
    title: m.title?.trim() || titleFromRepo(repo.name),
    description: m.description?.trim() || repo.description || "",
    platforms: normalizePlatforms(m),
    releaseDate: m.releaseDate?.slice(0, 10) || repo.created_at.slice(0, 10),
    playUrl,
    coverUrl,
    visible: !m.hidden,
  };
}

async function syncGitHub(result: SyncResult) {
  const headers: Record<string, string> = {
    "User-Agent": UA,
    Accept: "application/vnd.github+json",
  };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  // A 304 against a stored ETag doesn't count toward GitHub's rate limit.
  const etag = await getSetting("_sync.gh_etag");
  if (etag) headers["If-None-Match"] = etag;

  const res = await fetch(
    `https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=created`,
    { headers, cache: "no-store" },
  );
  if (res.status === 304) return;
  if (!res.ok) {
    result.errors.push(`GitHub ${res.status}`);
    return;
  }
  const repos = ((await res.json()) as Repo[]).filter(
    (r) => !r.fork && !r.archived && r.name !== SITE_REPO && !r.name.startsWith("."),
  );

  const existing = await db.select().from(games);
  const byRepo = new Map(existing.filter((g) => g.repo).map((g) => [g.repo!, g]));

  for (const repo of repos) {
    const row = byRepo.get(repo.name);

    if (!row) {
      const manifest = await fetchManifest(repo);
      const fields = manifest
        ? manifestFields(repo, manifest)
        : {
            title: titleFromRepo(repo.name),
            description: repo.description ?? "",
            platforms: ["Browser"],
            releaseDate: repo.created_at.slice(0, 10),
            playUrl: repo.has_pages ? pagesUrl(repo.name) : null,
            coverUrl: null,
            // No manifest means it wasn't published with the skill, so it
            // could be a birthday card rather than a game. Start hidden.
            visible: false,
          };
      const slug = await uniqueGameSlug(slugify(fields.title));
      await db.insert(games).values({
        ...fields,
        repo: repo.name,
        slug,
        sourceUrl: repo.html_url,
        position: await nextTopPosition(games),
      });
      if (fields.visible) {
        result.newGames++;
        result.paths.push(`/games/${slug}`);
      }
      continue;
    }

    const untouched = row.updatedAt.getTime() === row.createdAt.getTime();
    if (untouched && !row.visible) {
      const manifest = await fetchManifest(repo);
      if (manifest) {
        const fields = manifestFields(repo, manifest);
        await db
          .update(games)
          .set({
            ...fields,
            coverUrl: fields.coverUrl ?? row.coverUrl,
            position: await nextTopPosition(games),
            // Keep updatedAt === createdAt so the row still reads as "never edited by Dean".
            updatedAt: row.createdAt,
          })
          .where(eq(games.id, row.id));
        result.updatedGames++;
        if (fields.visible) result.paths.push(`/games/${row.slug}`);
        continue;
      }
    }

    if (!row.playUrl && repo.has_pages) {
      await db.update(games).set({ playUrl: pagesUrl(repo.name) }).where(eq(games.id, row.id));
      result.updatedGames++;
    }
  }

  const newEtag = res.headers.get("etag");
  if (newEtag) await setSetting("_sync.gh_etag", newEtag);
}

function decodeEntities(s: string): string {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)));
}

function tag(xml: string, name: string): string | null {
  const m = xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`));
  return m ? decodeEntities(m[1].trim()) : null;
}

type FeedEntry = { id: string; title: string; description: string; published: string | null; isShort: boolean };

async function readFeed(query: string, label: string, result: SyncResult): Promise<FeedEntry[] | null> {
  const res = await fetch(`https://www.youtube.com/feeds/videos.xml?${query}`, {
    headers: { "User-Agent": UA },
    cache: "no-store",
  });
  if (!res.ok) {
    result.errors.push(`${label} ${res.status}`);
    return null;
  }
  const xml = await res.text();
  return xml
    .split("<entry>")
    .slice(1)
    .flatMap((entry) => {
      const id = tag(entry, "yt:videoId");
      if (!id) return [];
      const link = entry.match(/<link rel="alternate" href="([^"]+)"/)?.[1] ?? "";
      return [
        {
          id,
          title: cleanText(tag(entry, "title") ?? "") || "Untitled video",
          description: cleanText(tag(entry, "media:description") ?? ""),
          published: tag(entry, "published"),
          isShort: link.includes("/shorts/"),
        },
      ];
    });
}

/**
 * Inserts the entries it hasn't seen. With a `shelf`, it also files videos it
 * already has onto that shelf, but only ones still on no shelf, so a shelf
 * picked in the admin is never overwritten.
 */
async function addEntries(entries: FeedEntry[], result: SyncResult, shelf: string | null) {
  // Feeds are newest-first; insert oldest-first so the newest ends up on top.
  for (const e of [...entries].reverse()) {
    const [hit] = await db.select({ id: videos.id, shelf: videos.shelf }).from(videos).where(eq(videos.youtubeId, e.id));
    if (hit) {
      if (shelf && !hit.shelf) {
        await db.update(videos).set({ shelf }).where(eq(videos.id, hit.id));
        result.updatedVideos++;
        result.paths.push(`/content/${e.id}`);
      }
      continue;
    }
    await db.insert(videos).values({
      youtubeId: e.id,
      title: e.title,
      description: e.description,
      publishedAt: e.published ? new Date(e.published) : null,
      isShort: e.isShort,
      shelf,
      position: await nextTopPosition(videos),
    });
    result.newVideos++;
    result.paths.push(`/content/${e.id}`);
  }
}

async function syncYouTube(result: SyncResult) {
  const uploads = await readFeed(`channel_id=${YOUTUBE_CHANNEL_ID}`, "YouTube", result);
  if (uploads) await addEntries(uploads, result, null);
  // After the uploads, so a new video lands first, then gets filed on its shelf.
  for (const s of SITE.shelves) {
    const entries = await readFeed(`playlist_id=${s.playlistId}`, `Playlist ${s.title}`, result);
    if (entries) await addEntries(entries, result, s.key);
  }
}

export async function runSync({ force = false } = {}): Promise<SyncResult> {
  const result: SyncResult = { ran: false, newGames: 0, newVideos: 0, updatedGames: 0, updatedVideos: 0, errors: [], paths: [] };
  if (!(await claimSlot(force))) return result;
  result.ran = true;
  await Promise.all([
    GITHUB_USER ? syncGitHub(result).catch((e) => void result.errors.push(`GitHub: ${String(e)}`)) : null,
    syncYouTube(result).catch((e) => void result.errors.push(`YouTube: ${String(e)}`)),
  ]);
  return result;
}

export function changed(r: SyncResult) {
  return r.newGames + r.newVideos + r.updatedGames + r.updatedVideos > 0;
}

/** The pages a sync touched, plus the lists and home that show them. */
export function changedPaths(r: SyncResult): string[] {
  if (!r.paths.length) return [];
  const lists = new Set<string>(["/", "/llms.txt"]);
  for (const p of r.paths) lists.add(p.startsWith("/games") ? "/games" : "/content");
  return [...r.paths, ...lists];
}
