import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { SITE } from "./sites";

/**
 * This site's logo artwork as a data URL, for the images Next draws on the
 * server (share image, favicon, Apple icon). The renderer can't fetch
 * /public, so it reads assets/logo-<site>.png (660px wide). Read once when the
 * module loads, so the images stay static.
 */
export const LOGO_DATA_URL = `data:image/png;base64,${(await readFile(join(process.cwd(), `assets/logo-${SITE.id}.png`))).toString("base64")}`;

/** The artwork's height for a given width. */
export const logoHeight = (width: number) => Math.round((width * 599) / 660);
