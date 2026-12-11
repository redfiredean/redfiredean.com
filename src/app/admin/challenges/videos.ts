import "server-only";
import { asc, desc } from "drizzle-orm";
import { db, videos } from "@/db";
import type { PickableVideo } from "@/components/admin/fields";

/** Every video on the site, for the challenge form's video pickers. */
export async function pickableVideos(): Promise<PickableVideo[]> {
  return db
    .select({ youtubeId: videos.youtubeId, title: videos.title, isShort: videos.isShort, shelf: videos.shelf })
    .from(videos)
    .orderBy(asc(videos.position), desc(videos.publishedAt));
}
