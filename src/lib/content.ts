import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { and, asc, desc, eq } from "drizzle-orm";
import { challenges, db, games, reviews, settings, videos, type Video } from "@/db";
import { SITE } from "./sites";
import { TEXT_DEFAULTS } from "./site";

/**
 * Every public read is cached under one tag. Admin saves call
 * `updateTag(CONTENT_TAG)`; the GitHub/YouTube sync calls
 * `revalidateTag(CONTENT_TAG, { expire: 0 })`. The site is small enough that
 * one tag beats tracking which page shows which row.
 */
export const CONTENT_TAG = "content";

export type SiteText = Record<string, string>;

export async function getText(): Promise<SiteText> {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("max");
  const rows = await db.select().from(settings);
  const text: SiteText = { ...TEXT_DEFAULTS };
  for (const r of rows) if (!r.key.startsWith("_")) text[r.key] = r.value;
  return text;
}

export async function getGames() {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("max");
  return db
    .select()
    .from(games)
    .where(eq(games.visible, true))
    .orderBy(asc(games.position), desc(games.id));
}

export async function getGame(slug: string) {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("max");
  const [row] = await db
    .select()
    .from(games)
    .where(and(eq(games.slug, slug), eq(games.visible, true)));
  return row ?? null;
}

export async function getVideos() {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("max");
  return db
    .select()
    .from(videos)
    .where(eq(videos.visible, true))
    .orderBy(asc(videos.position), desc(videos.publishedAt));
}

export async function getVideo(youtubeId: string) {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("max");
  const [row] = await db
    .select()
    .from(videos)
    .where(and(eq(videos.youtubeId, youtubeId), eq(videos.visible, true)));
  return row ?? null;
}

export async function getReviews() {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("max");
  return db
    .select()
    .from(reviews)
    .where(eq(reviews.visible, true))
    .orderBy(asc(reviews.position), desc(reviews.id));
}

export async function getReview(slug: string) {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("max");
  const [row] = await db
    .select()
    .from(reviews)
    .where(and(eq(reviews.slug, slug), eq(reviews.visible, true)));
  return row ?? null;
}

export async function getChallenges() {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("max");
  return db
    .select()
    .from(challenges)
    .where(eq(challenges.visible, true))
    .orderBy(asc(challenges.position), desc(challenges.id));
}

export async function getChallenge(slug: string) {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("max");
  const [row] = await db
    .select()
    .from(challenges)
    .where(and(eq(challenges.slug, slug), eq(challenges.visible, true)));
  return row ?? null;
}

export type VideoShelf = { key: string; title: string; videos: Video[] };

/**
 * The Content page's shelves, in SITE.shelves order, then "More videos" for
 * anything not on a playlist. A site without shelves gets one untitled shelf.
 * Empty shelves are dropped.
 */
export function shelve(list: Video[]): VideoShelf[] {
  if (!SITE.shelves.length) return [{ key: "all", title: "", videos: list }];
  const keys = new Set(SITE.shelves.map((s) => s.key));
  const shelves: VideoShelf[] = SITE.shelves.map((s) => ({
    key: s.key,
    title: s.title,
    videos: list.filter((v) => v.shelf === s.key),
  }));
  shelves.push({ key: "more", title: "More videos", videos: list.filter((v) => !v.shelf || !keys.has(v.shelf)) });
  return shelves.filter((s) => s.videos.length);
}

/** Videos in the order the Content page shows them, for next/previous. */
export const pageOrder = (list: Video[]) => shelve(list).flatMap((s) => s.videos);
