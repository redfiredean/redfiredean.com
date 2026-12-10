import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { CONTENT_TAG } from "@/lib/content";
import { GITHUB_USER } from "@/lib/site";

/**
 * Fun facts about a game, worked out from its GitHub repo.
 *
 * Costs three GitHub API calls per game (the file list, the newest save, the
 * oldest save). The code itself is read from raw.githubusercontent.com, which
 * doesn't count against the API rate limit. Never throws: a repo that can't be
 * read returns null, and a half-read one returns what it got.
 */

export type LanguageShare = { name: string; lines: number; percent: number };

export type GameStats = {
  /** Non-blank lines across the code files that were read. */
  lines: number;
  /** Code files that were read. */
  files: number;
  /** Bytes of code that were read (≈ characters typed). */
  codeBytes: number;
  /** By share of lines, biggest first. HTML files are split into their HTML,
   *  <style> (CSS) and <script> (JavaScript) parts. */
  languages: LanguageShare[];
  pictures: number;
  sounds: number;
  /** Commits. Null when GitHub didn't say. */
  saves: number | null;
  /** ISO dates of the oldest and newest commit. */
  firstSave: string | null;
  lastSave: string | null;
  /** Days from the first save to the last, rounded up (at least 1). */
  daysInTheMaking: number | null;
  /** False if some files were skipped by the cap or couldn't be read. */
  complete: boolean;
};

const UA = "redfiredean.com-stats";
const MAX_FILES = 150;
const MAX_FILE_BYTES = 300 * 1024;
const CONCURRENCY = 8;
const TIMEOUT_MS = 8_000;

const LANGUAGE_BY_EXT: Record<string, string> = {
  html: "HTML",
  htm: "HTML",
  js: "JavaScript",
  mjs: "JavaScript",
  cjs: "JavaScript",
  jsx: "JavaScript",
  ts: "TypeScript",
  tsx: "TypeScript",
  mts: "TypeScript",
  css: "CSS",
  scss: "CSS",
  py: "Python",
  lua: "Lua",
  gd: "GDScript",
  cs: "C#",
  java: "Java",
  swift: "Swift",
  glsl: "Shaders",
  frag: "Shaders",
  vert: "Shaders",
};
const PICTURE_EXT = new Set(["png", "jpg", "jpeg", "gif", "webp", "svg", "bmp", "avif"]);
const SOUND_EXT = new Set(["mp3", "wav", "ogg", "m4a", "aac", "flac", "opus"]);

// Folders that hold other people's code or build output, plus dot-folders
// (.github, .claude, .vscode).
const SKIP_DIR = /(^|\/)(node_modules|dist|build|out|vendor|vendors|third_party|coverage|\.[^/]+)\//i;
// Minified/bundled files and copies of well-known game libraries.
const SKIP_FILE =
  /\.(min|bundle|prod|production)\.[a-z]+$|^(three|phaser|pixi|p5|matter|howler|jquery|babylon|cannon(-es)?|kaboom|kaplay|ammo|lodash|tone|gsap|planck|box2d|react(-dom)?|vue)([.-][^/]*)?\.m?js$/i;

type TreeEntry = { path: string; type: string; size?: number };

function ghHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    "User-Agent": UA,
    Accept: "application/vnd.github+json",
  };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  return headers;
}

async function get(url: string, headers: Record<string, string>): Promise<Response | null> {
  try {
    const res = await fetch(url, { headers, signal: AbortSignal.timeout(TIMEOUT_MS) });
    return res.ok ? res : null;
  } catch {
    return null;
  }
}

/** "repo" (a row from the sync) or "owner/repo" (typed by hand). */
function parseRepo(repo: string): { owner: string; name: string } | null {
  const parts = repo.trim().replace(/\.git$/, "").split("/").filter(Boolean);
  const [owner, name] = parts.length === 1 ? [GITHUB_USER, parts[0]] : parts.slice(-2);
  const ok = /^[\w.-]+$/;
  return owner && name && ok.test(owner) && ok.test(name) ? { owner, name } : null;
}

const ext = (path: string) => path.slice(path.lastIndexOf(".") + 1).toLowerCase();
const basename = (path: string) => path.slice(path.lastIndexOf("/") + 1);

function countLines(text: string): number {
  let n = 0;
  for (const line of text.split("\n")) if (line.trim()) n++;
  return n;
}

/** Splits an HTML file into what's in <style>, what's in <script>, and the rest. */
function splitHtml(text: string): Record<string, string> {
  const parts: Record<string, string> = { HTML: "", CSS: "", JavaScript: "" };
  let rest = "";
  let last = 0;
  for (const m of text.matchAll(/<(script|style)\b[^>]*>([\s\S]*?)<\/\1\s*>/gi)) {
    const tagStart = m.index;
    const bodyStart = tagStart + m[0].indexOf(">") + 1;
    rest += text.slice(last, bodyStart) + "\n";
    parts[m[1].toLowerCase() === "style" ? "CSS" : "JavaScript"] += m[2] + "\n";
    last = bodyStart + m[2].length;
  }
  parts.HTML = rest + text.slice(last);
  return parts;
}

/** Runs `fn` over `items`, at most `limit` at a time. */
async function mapLimit<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const out = new Array<R>(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i]);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return out;
}

function lastPage(link: string | null): number {
  const m = link?.match(/[?&]page=(\d+)[^>]*>;\s*rel="last"/);
  return m ? Number(m[1]) : 1;
}

type Commit = { commit?: { author?: { date?: string }; committer?: { date?: string } } };
const commitDate = (c: Commit | undefined) => c?.commit?.author?.date ?? c?.commit?.committer?.date ?? null;

async function fetchSaves(base: string, headers: Record<string, string>) {
  const none = { saves: null, firstSave: null, lastSave: null };
  const res = await get(`${base}/commits?per_page=1`, headers);
  if (!res) return none;
  try {
    const total = lastPage(res.headers.get("link"));
    const [newest] = (await res.json()) as Commit[];
    if (!newest) return none;
    let oldest = newest;
    if (total > 1) {
      const first = await get(`${base}/commits?per_page=1&page=${total}`, headers);
      oldest = first ? (((await first.json()) as Commit[])[0] ?? newest) : newest;
    }
    return { saves: total, firstSave: commitDate(oldest), lastSave: commitDate(newest) };
  } catch {
    return none;
  }
}

function daysBetween(first: string | null, last: string | null): number | null {
  if (!first || !last) return null;
  const span = Math.abs(Date.parse(last) - Date.parse(first));
  if (Number.isNaN(span)) return null;
  // Elapsed time, not calendar dates: an evening that runs past midnight UTC
  // is still one day.
  return Math.max(1, Math.ceil(span / 86_400_000));
}

export async function fetchGameStats(repo: string): Promise<GameStats | null> {
  try {
    const parsed = parseRepo(repo);
    if (!parsed) return null;
    const { owner, name } = parsed;
    const headers = ghHeaders();
    const base = `https://api.github.com/repos/${owner}/${name}`;

    const [treeRes, saves] = await Promise.all([
      get(`${base}/git/trees/HEAD?recursive=1`, headers),
      fetchSaves(base, headers),
    ]);

    let tree: TreeEntry[] = [];
    let treeTruncated = false;
    if (treeRes) {
      try {
        const body = (await treeRes.json()) as { tree?: TreeEntry[]; truncated?: boolean };
        tree = (body.tree ?? []).filter((t) => t.type === "blob");
        treeTruncated = Boolean(body.truncated);
      } catch {
        /* treat as empty */
      }
    }
    // Empty or unreadable repo with no history either: nothing to say.
    if (!tree.length && saves.saves === null) return null;

    const visible = tree.filter((t) => !SKIP_DIR.test(t.path));
    const pictures = visible.filter((t) => PICTURE_EXT.has(ext(t.path))).length;
    const sounds = visible.filter((t) => SOUND_EXT.has(ext(t.path))).length;
    const code = visible.filter(
      (t) =>
        LANGUAGE_BY_EXT[ext(t.path)] &&
        !SKIP_FILE.test(basename(t.path)) &&
        (t.size ?? 0) > 0 &&
        (t.size ?? 0) <= MAX_FILE_BYTES,
    );
    const toRead = code.slice(0, MAX_FILES);

    const rawBase = `https://raw.githubusercontent.com/${owner}/${name}/HEAD/`;
    const texts = await mapLimit(toRead, CONCURRENCY, async (t) => {
      const res = await get(rawBase + t.path.split("/").map(encodeURIComponent).join("/"), {
        "User-Agent": UA,
      });
      try {
        return res ? await res.text() : null;
      } catch {
        return null;
      }
    });

    const byLanguage = new Map<string, number>();
    let files = 0;
    let codeBytes = 0;
    toRead.forEach((t, i) => {
      const text = texts[i];
      if (text === null) return;
      files++;
      codeBytes += t.size ?? text.length;
      const lang = LANGUAGE_BY_EXT[ext(t.path)];
      const parts = lang === "HTML" ? splitHtml(text) : { [lang]: text };
      for (const [l, body] of Object.entries(parts)) {
        const n = countLines(body);
        if (n) byLanguage.set(l, (byLanguage.get(l) ?? 0) + n);
      }
    });

    const lines = [...byLanguage.values()].reduce((a, b) => a + b, 0);
    const languages = [...byLanguage.entries()]
      .map(([n, l]) => ({ name: n, lines: l, percent: lines ? (l / lines) * 100 : 0 }))
      .sort((a, b) => b.lines - a.lines);

    return {
      lines,
      files,
      codeBytes,
      languages,
      pictures,
      sounds,
      ...saves,
      daysInTheMaking: daysBetween(saves.firstSave, saves.lastSave),
      complete: !treeTruncated && !!treeRes && files === toRead.length && saves.saves !== null,
    };
  } catch {
    return null;
  }
}

export async function getGameStats(repo: string): Promise<GameStats | null> {
  "use cache";
  cacheTag(CONTENT_TAG);
  const stats = await fetchGameStats(repo);
  // A failed read (rate limit, GitHub down) retries within the hour instead
  // of sticking for a day.
  if (stats?.complete) cacheLife("days");
  else cacheLife("hours");
  return stats;
}
