import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { and, asc, desc, eq } from "drizzle-orm";
import { db, games, reviews, settings, videos } from "@/db";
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
