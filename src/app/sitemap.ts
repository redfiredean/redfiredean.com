import type { MetadataRoute } from "next";
import { getGames, getReviews, getVideos } from "@/lib/content";
import { abs } from "@/lib/seo";

/** Built from the database, so every new game, video or review is listed the moment it's visible. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [games, videos, reviews] = await Promise.all([getGames(), getVideos(), getReviews()]);
  const latest = (dates: (Date | string | null | undefined)[]) =>
    dates.map((d) => (d ? new Date(d) : null)).filter((d): d is Date => !!d && !Number.isNaN(d.getTime())).sort((a, b) => +b - +a)[0];

  return [
    { url: abs("/"), changeFrequency: "weekly", priority: 1, lastModified: latest([...games.map((g) => g.updatedAt), ...videos.map((v) => v.publishedAt)]) },
    { url: abs("/games"), changeFrequency: "weekly", priority: 0.9, lastModified: latest(games.map((g) => g.updatedAt)) },
    { url: abs("/content"), changeFrequency: "daily", priority: 0.8, lastModified: latest(videos.map((v) => v.publishedAt)) },
    { url: abs("/reviews"), changeFrequency: "weekly", priority: 0.8, lastModified: latest(reviews.map((r) => r.updatedAt)) },
    { url: abs("/about"), changeFrequency: "monthly", priority: 0.5 },
    { url: abs("/privacy"), changeFrequency: "yearly", priority: 0.2 },
    ...games.map((g) => ({ url: abs(`/games/${g.slug}`), lastModified: g.updatedAt, changeFrequency: "monthly" as const, priority: 0.8, images: g.coverUrl ? [g.coverUrl] : undefined })),
    ...videos.map((v) => ({ url: abs(`/content/${v.youtubeId}`), lastModified: v.publishedAt ?? v.createdAt, changeFrequency: "yearly" as const, priority: 0.6 })),
    ...reviews.map((r) => ({ url: abs(`/reviews/${r.slug}`), lastModified: r.updatedAt, changeFrequency: "monthly" as const, priority: 0.7, images: r.coverUrl ? [r.coverUrl] : undefined })),
  ];
}
