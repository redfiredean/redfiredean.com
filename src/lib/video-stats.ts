import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { CONTENT_TAG } from "@/lib/content";
import { YOUTUBE_CHANNEL_ID } from "@/lib/site";

/**
 * Stats for one YouTube video.
 *
 * With `YOUTUBE_API_KEY` set, one YouTube Data API call (1 unit of the 10,000
 * daily quota) gives views, likes, comments and length. Without it, or if the
 * API call fails, the public watch page is read instead: that gives views and
 * likes, and the length only when YouTube serves the full player data (it
 * often asks server traffic to sign in first, and then leaves it out). If the
 * page holds back the views too, the channel's public feed fills them in: it
 * lists views and likes for the latest 15 uploads, and it's the same feed the
 * sync already reads from Vercel without trouble. Never
 * throws: an unreadable video returns null, and a half-read one returns what
 * it got.
 */

export type VideoStats = {
  views: number | null;
  /** Null when hidden, zero on the watch page (no count is shown), or unread. */
  likes: number | null;
  /** Only the API knows this. Null when comments are off or unread. */
  comments: number | null;
  durationSeconds: number | null;
  /** False if the view count couldn't be read. */
  complete: boolean;
};

const TIMEOUT_MS = 8_000;
const BROWSER_UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

/** A whole, non-negative count from "832", "1,234" or 832. Anything else is null. */
function toCount(value: unknown): number | null {
  if (typeof value === "number") return Number.isSafeInteger(value) && value >= 0 ? value : null;
  if (typeof value !== "string") return null;
  const digits = value.replace(/,/g, "");
  if (!/^\d+$/.test(digits)) return null;
  const n = Number(digits);
  return Number.isSafeInteger(n) ? n : null;
}

/** "PT1H2M3S" → 3723. "P0D" (a live stream) and anything unparseable → null. */
function parseIsoDuration(value: unknown): number | null {
  if (typeof value !== "string") return null;
  const m = value.match(/^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/);
  if (!m) return null;
  const [d, h, min, s] = m.slice(1).map((x) => Number(x ?? 0));
  const total = ((d * 24 + h) * 60 + min) * 60 + s;
  return total > 0 ? total : null;
}

function result(views: number | null, likes: number | null, comments: number | null, durationSeconds: number | null) {
  if (views === null && likes === null && comments === null && durationSeconds === null) return null;
  return { views, likes, comments, durationSeconds, complete: views !== null } satisfies VideoStats;
}

async function fromApi(id: string, key: string): Promise<VideoStats | null> {
  try {
    const url = new URL("https://www.googleapis.com/youtube/v3/videos");
    url.search = new URLSearchParams({ part: "statistics,contentDetails", id, key }).toString();
    const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!res.ok) return null;
    const body = (await res.json()) as {
      items?: {
        statistics?: { viewCount?: string; likeCount?: string; commentCount?: string };
        contentDetails?: { duration?: string };
      }[];
    };
    const item = body.items?.[0];
    if (!item) return null;
    return result(
      toCount(item.statistics?.viewCount),
      toCount(item.statistics?.likeCount),
      toCount(item.statistics?.commentCount),
      parseIsoDuration(item.contentDetails?.duration),
    );
  } catch {
    return null;
  }
}

async function fromWatchPage(id: string): Promise<VideoStats | null> {
  try {
    const res = await fetch(`https://www.youtube.com/watch?v=${id}&hl=en`, {
      headers: { "User-Agent": BROWSER_UA, "Accept-Language": "en-US,en;q=0.9" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) return null;
    const html = await res.text();
    // A removed or private video comes back as a generic page.
    if (!html.includes(`"${id}"`)) return null;

    // The page carries one "viewCount" for this video (videoDetails when the
    // player data is there, otherwise the view-count chip).
    const views = toCount(html.match(/"viewCount":"(\d+)"/)?.[1]);
    // The like button's screen-reader text, e.g. "7 likes" / "1 like", or its
    // tooltip, "like this video along with 7 other people". A video with no
    // likes shows neither, so this can't tell zero from unknown.
    const likes = toCount(
      html.match(/"accessibilityText":"([\d,]+) likes?"/)?.[1] ??
        html.match(/like this video along with ([\d,]+) other (?:people|person)/)?.[1],
    );
    const seconds = toCount(html.match(/"lengthSeconds":"(\d+)"/)?.[1]);
    const ms = toCount(html.match(/"approxDurationMs":"(\d+)"/)?.[1]);
    const durationSeconds = seconds || (ms ? Math.round(ms / 1000) : null);

    return result(views, likes, null, durationSeconds);
  } catch {
    return null;
  }
}

/** Views and likes from the channel feed (latest 15 uploads only). */
async function fromFeed(id: string): Promise<VideoStats | null> {
  try {
    const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${YOUTUBE_CHANNEL_ID}`, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) return null;
    const xml = await res.text();
    const entry = xml.split("<entry>").find((e) => e.includes(`<yt:videoId>${id}</yt:videoId>`));
    if (!entry) return null;
    const views = toCount(entry.match(/<media:statistics views="(\d+)"/)?.[1]);
    // Since YouTube hid dislikes, the star rating's count is the like count.
    const likes = toCount(entry.match(/<media:starRating count="(\d+)"/)?.[1]);
    return result(views, likes || null, null, null);
  } catch {
    return null;
  }
}

export async function fetchVideoStats(youtubeId: string): Promise<VideoStats | null> {
  if (!/^[\w-]{11}$/.test(youtubeId)) return null;
  const key = process.env.YOUTUBE_API_KEY;
  const fromKey = key ? await fromApi(youtubeId, key) : null;
  if (fromKey) return fromKey;
  const page = await fromWatchPage(youtubeId);
  if (page?.complete && page.likes !== null) return page;
  const feed = await fromFeed(youtubeId);
  if (!feed) return page;
  return result(page?.views ?? feed.views, page?.likes ?? feed.likes, null, page?.durationSeconds ?? null);
}

export async function getVideoStats(youtubeId: string): Promise<VideoStats | null> {
  "use cache";
  cacheTag(CONTENT_TAG);
  const stats = await fetchVideoStats(youtubeId);
  // A failed read (YouTube blocking, a timeout) retries within minutes
  // instead of sticking for hours.
  if (stats?.complete) cacheLife("hours");
  else cacheLife("minutes");
  return stats;
}
