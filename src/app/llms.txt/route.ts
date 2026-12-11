import { getChallenges, getGames, getReviews, getText, getVideos, type SiteText } from "@/lib/content";
import { excerpt, formatDate } from "@/lib/format";
import { abs } from "@/lib/seo";
import { TEXT_DEFAULTS } from "@/lib/site";
import { SECTION_LABELS, SITE } from "@/lib/sites";

/**
 * /llms.txt — the llmstxt.org convention: a plain-markdown map of the site for
 * AI answer engines. Generated from the same cached data as the pages, so it
 * is always current.
 */
export async function GET() {
  const text = await getText();
  const body = SITE.id === "devon" ? await devonLines(text) : await deanLines(text);
  const lines = [
    `# ${SITE.name}`,
    "",
    ...body,
    "## Pages",
    ...SITE.nav.map((href) => `- [${SECTION_LABELS[href]}](${abs(href)})`),
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
}

/** The kid's own words once they've written them; never the placeholder. */
const story = (text: SiteText) =>
  text["about.body"] !== TEXT_DEFAULTS["about.body"] ? [text["about.body"].split(/\n\s*\n/)[0] ?? "", ""] : [];

async function deanLines(text: SiteText) {
  const [games, videos, reviews] = await Promise.all([getGames(), getVideos(), getReviews()]);
  return [
    "> Red Fire Dean is a young game developer and YouTuber. He builds browser games (playable free on this site), posts gameplay videos on YouTube, and writes star-rated reviews of the games he plays.",
    "",
    ...story(text),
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
  ];
}

async function devonLines(text: SiteText) {
  const [videos, challenges] = await Promise.all([getVideos(), getChallenges()]);
  return [
    "> Blue Fire Devon is a young trick shot maker and YouTuber. He films trick shots and gaming videos, and posts trick shot challenges on this site with the setup steps and rules so anyone can try them at home.",
    "",
    ...story(text),
    `- YouTube: ${text["links.youtube"]}`,
    "",
    "## Trick shot challenges",
    ...(challenges.length
      ? challenges.map((c) => `- [${c.title}](${abs(`/challenges/${c.slug}`)}): ${excerpt(c.description, 200)}${c.steps.length ? ` ${c.steps.length} steps.` : ""}`)
      : ["- None yet."]),
    "",
    ...SITE.shelves.flatMap((s) => {
      const list = videos.filter((v) => v.shelf === s.key).slice(0, 30);
      return list.length ? [`## ${s.title} videos`, ...list.map((v) => `- [${v.title}](${abs(`/content/${v.youtubeId}`)})${v.publishedAt ? `, ${formatDate(v.publishedAt)}` : ""}`), ""] : [];
    }),
  ];
}
