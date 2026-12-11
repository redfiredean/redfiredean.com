import { FLAME_BASE, FLAME_INNER_BASE, FLAME_INNER_PATH, FLAME_INNER_TOP, FLAME_PATH, FLAME_TOP } from "@/lib/flame";

/* The favicon: the flame as an SVG, in this site's colours. Built at build
   time (no request data), so it is served as a static file. */
export const contentType = "image/svg+xml";

export default function Icon() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-40 -112 1648 1648">
  <defs>
    <linearGradient id="g" x1="0.3" y1="0" x2="0.65" y2="1"><stop offset="0" stop-color="${FLAME_TOP}"/><stop offset="1" stop-color="${FLAME_BASE}"/></linearGradient>
    <linearGradient id="i" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${FLAME_INNER_TOP}"/><stop offset="1" stop-color="${FLAME_INNER_BASE}"/></linearGradient>
  </defs>
  <path fill="url(#g)" fill-rule="evenodd" d="${FLAME_PATH}"/>
  <path fill="url(#i)" d="${FLAME_INNER_PATH}"/>
</svg>`;
  return new Response(svg, { headers: { "Content-Type": "image/svg+xml" } });
}
