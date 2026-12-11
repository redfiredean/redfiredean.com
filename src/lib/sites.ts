/**
 * One codebase, two sites. `NEXT_PUBLIC_SITE` (set per Vercel project, and
 * inlined at build time so client code sees it too) picks which kid's site
 * this build is: redfiredean.com or bluefiredevon.com. Everything that
 * differs between them lives here. Design lives in the shared components and
 * CSS, so a design change lands on both sites.
 *
 * Plain data only: this file is imported by client components.
 */

export type SiteId = "dean" | "devon";

/** Public sections, in nav order. */
export type Section = "/games" | "/content" | "/reviews" | "/challenges" | "/about";

/** A YouTube playlist that sorts videos onto a shelf of the Content page. */
export type Shelf = { key: string; title: string; playlistId: string };

export type SiteConfig = {
  id: SiteId;
  /** "Red Fire Dean" */
  name: string;
  /** "Red Fire": the eyebrow and the first half of the wordmark. */
  first: string;
  /** "Dean": the second half of the wordmark. */
  kid: string;
  domain: string;
  url: string;
  description: string;
  youtubeChannelId: string;
  /** The GitHub account games sync from, or null for a site without games. */
  githubUser: string | null;
  /** The site's own repo, skipped by the games sync. */
  siteRepo: string;
  nav: Section[];
  /** Content page shelves, filled from YouTube playlists. Empty = one grid. */
  shelves: Shelf[];
  /** The logo's four colours (FlameMark, favicon, Apple icon, share image). */
  flame: { top: string; base: string; innerTop: string; innerBase: string };
  /** Overrides for the colour dials in tokens.css / red-fire.css, set on <html>. */
  cssVars: Record<string, string>;
  /** The smoke's dye, as 0-1 RGB: "fire" runs base → tip, "deep" runs dark → base. */
  smoke: {
    fire: [RGB, RGB];
    deep: [RGB, RGB];
    /** Per-channel weight, so piled-up strokes stay the brand colour instead of burning white. */
    weight: RGB;
  };
  /** Share image and Apple icon colours (they can't read CSS variables). Triplets are "r,g,b". */
  og: {
    accent: string;
    appleGround: string;
    base: string;
    tip: string;
    /** The fire band's three tones along the foot. */
    band: [string, string, string];
    glow: string;
  };
  person: { knowsAbout: string[] };
};

type RGB = [number, number, number];

const DEAN: SiteConfig = {
  id: "dean",
  name: "Red Fire Dean",
  first: "Red Fire",
  kid: "Dean",
  domain: "redfiredean.com",
  url: "https://redfiredean.com",
  description: "Games Dean built, videos of him playing, and his reviews of everything else.",
  youtubeChannelId: "UC9W0KcXWjOSfCMno3CI5RNw",
  githubUser: "redfiredean",
  siteRepo: "redfiredean.com",
  nav: ["/games", "/content", "/reviews", "/about"],
  shelves: [],
  flame: { top: "#FF5C12", base: "#C81E14", innerTop: "#C23A08", innerBase: "#A12204" },
  // Dean's colours are the ones written in tokens.css and red-fire.css.
  cssVars: {},
  smoke: {
    // #C81E14 (the logo's base red) → #FF5C12 (its orange tip).
    fire: [
      [0.784, 0.118, 0.078],
      [1, 0.361, 0.071],
    ],
    // #7A0A10 (dark crimson) → #C81E14.
    deep: [
      [0.478, 0.039, 0.063],
      [0.784, 0.118, 0.078],
    ],
    weight: [1, 0.8, 0.6],
  },
  og: {
    accent: "#ff5a3d",
    appleGround: "#4a1208",
    base: "200,30,20",
    tip: "255,92,18",
    band: ["255,106,26", "227,25,47", "255,130,40"],
    glow: "255,90,20",
  },
  person: { knowsAbout: ["Game development", "HTML5 games", "Video games"] },
};

const DEVON: SiteConfig = {
  id: "devon",
  name: "Blue Fire Devon",
  first: "Blue Fire",
  kid: "Devon",
  domain: "bluefiredevon.com",
  url: "https://bluefiredevon.com",
  description: "Devon's trick shots, his gaming videos, and trick shot challenges you can try at home.",
  youtubeChannelId: "UCjaKctrctDBsjT1USavYSMg",
  githubUser: null,
  siteRepo: "redfiredean.com",
  nav: ["/content", "/challenges", "/about"],
  shelves: [
    { key: "trick-shots", title: "Trick Shots", playlistId: "PLRAXwSULRz88" },
    { key: "games", title: "Games", playlistId: "PLKkLTjgOa54E" },
  ],
  // The same flame, hue-shifted: deep royal blue at the base, sky blue at the tip.
  flame: { top: "#4FC3FF", base: "#1446D8", innerTop: "#0E5BC8", innerBase: "#0A2F9E" },
  cssVars: {
    "--accent-c": "0.16",
    "--accent-h": "255",
    "--brand-from": "#4aa3ff",
    "--brand-to": "#1f4fe0",
    "--fire-hot": "#a6ecff",
    "--fire-warm": "#3da5ff",
    "--flame-glow": "60 150 255",
  },
  smoke: {
    // #1446D8 (the logo's base blue) → #4FC3FF (its sky-blue tip).
    fire: [
      [0.078, 0.275, 0.847],
      [0.31, 0.765, 1],
    ],
    // #0A1C73 (midnight) → #1446D8.
    deep: [
      [0.039, 0.11, 0.45],
      [0.078, 0.275, 0.847],
    ],
    weight: [0.6, 0.85, 1],
  },
  og: {
    accent: "#4d9dff",
    appleGround: "#0a2a5c",
    base: "20,70,216",
    tip: "79,195,255",
    band: ["61,165,255", "31,79,224", "120,200,255"],
    glow: "40,140,255",
  },
  person: { knowsAbout: ["Trick shots", "Video games", "YouTube"] },
};

export const SITE: SiteConfig = process.env.NEXT_PUBLIC_SITE === "devon" ? DEVON : DEAN;

/** Each section's name in the nav, the footer and the share image. */
export const SECTION_LABELS: Record<Section, string> = {
  "/games": "Games",
  "/content": "Content",
  "/reviews": "Reviews",
  "/challenges": "Trick Shot Challenge",
  "/about": "About",
};

export const hasSection = (s: Section) => SITE.nav.includes(s);
