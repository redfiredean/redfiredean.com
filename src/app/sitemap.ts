import type { MetadataRoute } from "next";
import { getChallenges, getGames, getReviews, getVideos } from "@/lib/content";
import { abs } from "@/lib/seo";
import { hasSection } from "@/lib/sites";

/** Built from the database, so every new game, video, review or challenge is listed the moment it's visible. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [games, videos, reviews, challenges] = await Promise.all([
    hasSection("/games") ? getGames() : [],
    getVideos(),
    hasSection("/reviews") ? getReviews() : [],
    hasSection("/challenges") ? getChallenges() : [],
  ]);
  const latest = (dates: (Date | string | null | undefined)[]) =>
    dates.map((d) => (d ? new Date(d) : null)).filter((d): d is Date => !!d && !Number.isNaN(d.getTime())).sort((a, b) => +b - +a)[0];

  return [
    {
      url: abs("/"),
      changeFrequency: "weekly",
      priority: 1,
      lastModified: latest([...games.map((g) => g.updatedAt), ...challenges.map((c) => c.updatedAt), ...videos.map((v) => v.publishedAt)]),
    },
    ...(hasSection("/games") ? [{ url: abs("/games"), changeFrequency: "weekly" as const, priority: 0.9, lastModified: latest(games.map((g) => g.updatedAt)) }] : []),
    ...(hasSection("/challenges") ? [{ url: abs("/challenges"), changeFrequency: "weekly" as const, priority: 0.9, lastModified: latest(challenges.map((c) => c.updatedAt)) }] : []),
    { url: abs("/content"), changeFrequency: "daily", priority: 0.8, lastModified: latest(videos.map((v) => v.publishedAt)) },
    ...(hasSection("/reviews") ? [{ url: abs("/reviews"), changeFrequency: "weekly" as const, priority: 0.8, lastModified: latest(reviews.map((r) => r.updatedAt)) }] : []),
    { url: abs("/about"), changeFrequency: "monthly", priority: 0.5 },
    { url: abs("/privacy"), changeFrequency: "yearly", priority: 0.2 },
    ...games.map((g) => ({ url: abs(`/games/${g.slug}`), lastModified: g.updatedAt, changeFrequency: "monthly" as const, priority: 0.8, images: g.coverUrl ? [g.coverUrl] : undefined })),
    ...challenges.map((c) => ({ url: abs(`/challenges/${c.slug}`), lastModified: c.updatedAt, changeFrequency: "monthly" as const, priority: 0.8, images: c.coverUrl ? [c.coverUrl] : undefined })),
    ...videos.map((v) => ({ url: abs(`/content/${v.youtubeId}`), lastModified: v.publishedAt ?? v.createdAt, changeFrequency: "yearly" as const, priority: 0.6 })),
    ...reviews.map((r) => ({ url: abs(`/reviews/${r.slug}`), lastModified: r.updatedAt, changeFrequency: "monthly" as const, priority: 0.7, images: r.coverUrl ? [r.coverUrl] : undefined })),
  ];
}
