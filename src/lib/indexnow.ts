import "server-only";
import { abs, SITE_URL } from "./seo";

/**
 * Tells Bing (and through it ChatGPT search, Copilot, DuckDuckGo, Yandex)
 * that pages changed, so they're re-crawled in minutes instead of weeks.
 * Google doesn't take IndexNow; it reads the sitemap. Fire-and-forget: a
 * failed ping never breaks a save. Only runs in production.
 */
export async function pingIndexNow(paths: string[]) {
  const key = process.env.INDEXNOW_KEY;
  if (!key || process.env.VERCEL_ENV !== "production" || paths.length === 0) return;
  try {
    await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host: new URL(SITE_URL).host,
        key,
        keyLocation: abs("/indexnow-key.txt"),
        urlList: [...new Set(paths.map(abs))],
      }),
    });
  } catch {
    /* best effort */
  }
}
