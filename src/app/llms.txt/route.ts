import { getGames, getReviews, getText, getVideos } from "@/lib/content";
import { excerpt, formatDate } from "@/lib/format";
import { abs } from "@/lib/seo";
import { TEXT_DEFAULTS } from "@/lib/site";

/**
 * /llms.txt — the llmstxt.org convention: a plain-markdown map of the site for
 * AI answer engines. Generated from the same cached data as the pages, so it
 * is always current.
 */
export async function GET() {
  const [text, games, videos, reviews] = await Promise.all([getText(), getGames(), getVideos(), getReviews()]);
  const lines = [
    "# Red Fire Dean",
    "",
    "> Red Fire Dean is a young game developer and YouTuber. He builds browser games (playable free on this site), posts gameplay videos on YouTube, and writes star-rated reviews of the games he plays.",
    "",
    // Dean's own words once he's written them; never the placeholder.
    ...(text["about.body"] !== TEXT_DEFAULTS["about.body"] ? [text["about.body"].split(/\n\s*\n/)[0] ?? "", ""] : []),
    `- YouTube: ${text["links.youtube"]}`,
    `- GitHub (game source code): ${text["links.github"]}`,
    "",
    "## Games Dean built",
    ...games.map((g) => `- [${g.title}](${abs(`/games/${g.slug}`)}): ${excerpt(g.description, 200)} Platform: ${g.platforms.join(", ")}.${g.releaseDate ? ` Released ${formatDate(g.releaseDate)}.` : ""}`),
    "",
    "## Reviews",
    ...(reviews.length
      ? reviews.map((r) => `- [${r.gameTitle} review](${abs(`/reviews/${r.slug}`)}): ${r.rating}/5 stars${r.platform ? ` (${r.platform})` : ""}. ${excerpt(r.body, 180)}`)
      : ["- None yet."]),
    "",
    "## Videos",
    ...videos.slice(0, 30).map((v) => `- [${v.title}](${abs(`/content/${v.youtubeId}`)})${v.publishedAt ? `, ${formatDate(v.publishedAt)}` : ""}`),
    "",
    "## Pages",
    `- [Games](${abs("/games")})`,
    `- [Content](${abs("/content")})`,
    `- [Reviews](${abs("/reviews")})`,
    `- [About](${abs("/about")})`,
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
}
