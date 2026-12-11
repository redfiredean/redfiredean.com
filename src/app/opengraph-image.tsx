import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { getText } from "@/lib/content";
import { SECTION_LABELS, SITE } from "@/lib/sites";
import { FLAME_BASE, FLAME_INNER_BASE, FLAME_INNER_PATH, FLAME_INNER_TOP, FLAME_PATH, FLAME_TOP, FLAME_VIEWBOX } from "@/lib/flame";

export const alt = SITE.id === "devon" ? "Blue Fire Devon: trick shots, videos and challenges" : "Red Fire Dean: games, videos and reviews";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/* The share card, drawn from the site's own pieces: the near-black ground,
   the dot grid lit in the site's colour where the smoke would be, the fire along the bottom,
   the header's wordmark, the kid's homepage headline (so it follows their edits)
   and the nav's section pills. Poppins is the site's display face; the image
   renderer needs the raw font files, so they live in /assets. */

/* Read once when the module loads (the docs' pattern), not per request: a
   read inside the handler counts as live work and makes the image dynamic. */
const [extraBold, semiBold, medium] = await Promise.all(
  ["ExtraBold", "SemiBold", "Medium"].map((w) => readFile(join(process.cwd(), `assets/Poppins-${w}.ttf`))),
);

const GROUND = "#0b0a0c";
const FG = "#e6e4e8";
const MUTED = "#8e8a93";
const ACCENT = SITE.og.accent;
const { base: BASE, tip: TIP, band: BAND, glow: GLOW } = SITE.og;

function Flame({ width }: { width: number }) {
  return (
    <svg width={width} height={Math.round((width * 1423) / 1568)} viewBox={FLAME_VIEWBOX}>
      <defs>
        <linearGradient id="g" x1="0.3" y1="0" x2="0.65" y2="1">
          <stop offset="0" stopColor={FLAME_TOP} />
          <stop offset="1" stopColor={FLAME_BASE} />
        </linearGradient>
        <linearGradient id="i" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={FLAME_INNER_TOP} />
          <stop offset="1" stopColor={FLAME_INNER_BASE} />
        </linearGradient>
      </defs>
      <path fill="url(#g)" fillRule="evenodd" d={FLAME_PATH} />
      <path fill="url(#i)" d={FLAME_INNER_PATH} />
    </svg>
  );
}

/* The nav's section icons, with their accent detail lit. */
const ICONS = {
  Games: (
    <>
      <path d="M7.5 7h9a5 5 0 0 1 4.9 6l-.8 4a2.6 2.6 0 0 1-4.5 1.2L14.5 16h-5l-1.6 2.2a2.6 2.6 0 0 1-4.5-1.2l-.8-4A5 5 0 0 1 7.5 7z" />
      <path d="M8 10v3.4M6.3 11.7h3.4" />
      <circle cx="15.6" cy="10.6" r="1.25" fill={ACCENT} stroke="none" />
      <circle cx="17.6" cy="13" r="1.25" fill={ACCENT} stroke="none" />
    </>
  ),
  Content: (
    <>
      <rect x="2.8" y="5" width="18.4" height="13.4" rx="3.4" />
      <path d="M8.5 21h7" />
      <path d="M10.4 9.2v5l4.2-2.5z" fill={ACCENT} stroke="none" />
    </>
  ),
  Reviews: (
    <>
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v9a2.5 2.5 0 0 1-2.5 2.5H11l-4.6 3.6V17A2.5 2.5 0 0 1 4 14.5z" />
      <path d="M12 6.4l1.15 2.35 2.6.38-1.88 1.83.44 2.58L12 12.33l-2.31 1.21.44-2.58-1.88-1.83 2.6-.38z" fill={ACCENT} stroke="none" />
    </>
  ),
  "Trick Shot Challenge": (
    <>
      <path d="M7.2 13.2h9.6l-1.3 6.6a1.4 1.4 0 0 1-1.4 1.2H9.9a1.4 1.4 0 0 1-1.4-1.2z" />
      <path d="M3.4 12.4C4.6 7 9.6 3.6 14.4 5.4" strokeDasharray="0.1 2.9" strokeWidth="2.2" />
      <circle cx="17.3" cy="8" r="2" fill={ACCENT} stroke="none" />
    </>
  ),
};

/* The nav's sections, minus About. */
const PILLS = SITE.nav.filter((h) => h !== "/about").map((h) => SECTION_LABELS[h] as keyof typeof ICONS);

export default async function OpenGraphImage() {
  const text = await getText();
  const headline = text["home.title"];
  const headlineSize = headline.length > 70 ? 58 : headline.length > 48 ? 66 : 80;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: GROUND, fontFamily: "Poppins", color: FG }}>
        {/* Smoke: soft light in the logo's colours where the cursor has been. */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            backgroundImage:
              `radial-gradient(520px 380px at 88% 30%, rgba(${BASE},0.34), transparent 70%), radial-gradient(640px 300px at 18% 105%, rgba(${TIP},0.22), transparent 72%)`,
          }}
        />
        {/* The dot grid, a ground-coloured sheet with pinholes the light shows through. */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            backgroundImage: `radial-gradient(circle, transparent 1.3px, ${GROUND} 2px)`,
            backgroundSize: "18px 18px",
            opacity: 0.86,
          }}
        />
        {/* The fire band along the foot, as in the nav and footer. */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: 170,
            display: "flex",
            backgroundImage:
              `radial-gradient(220px 120px at 8% 100%, rgba(${BAND[0]},0.45), transparent 75%), radial-gradient(260px 140px at 30% 100%, rgba(${BAND[1]},0.4), transparent 75%), radial-gradient(240px 130px at 52% 100%, rgba(${BAND[2]},0.38), transparent 75%), radial-gradient(260px 140px at 74% 100%, rgba(${BAND[1]},0.42), transparent 75%), radial-gradient(220px 120px at 95% 100%, rgba(${BAND[0]},0.4), transparent 75%)`,
          }}
        />

        {/* The big flame, glowing on the right. */}
        <div style={{ position: "absolute", right: 70, top: 92, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div
            style={{
              position: "absolute",
              width: 520,
              height: 520,
              display: "flex",
              backgroundImage: `radial-gradient(circle, rgba(${GLOW},0.32), transparent 62%)`,
            }}
          />
          <Flame width={330} />
        </div>

        <div style={{ position: "relative", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 72px", width: "100%" }}>
          {/* The header's wordmark. */}
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <Flame width={52} />
            <div style={{ display: "flex", fontSize: 34, fontWeight: 800, letterSpacing: -0.5 }}>
              {SITE.first}<span style={{ color: MUTED, fontWeight: 600, marginLeft: 10 }}>{SITE.kid}</span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              maxWidth: 760,
              fontSize: headlineSize,
              fontWeight: 800,
              lineHeight: 1.04,
              letterSpacing: -2.4,
            }}
          >
            {headline}
          </div>

          {/* The nav's sections as pills. */}
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            {PILLS.map((label) => (
              <div
                key={label}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "12px 24px 12px 20px",
                  borderRadius: 999,
                  background: "rgba(255,255,255,0.07)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  fontSize: 24,
                  fontWeight: 600,
                  color: FG,
                }}
              >
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={MUTED} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  {ICONS[label]}
                </svg>
                {label}
              </div>
            ))}
            <div style={{ display: "flex", marginLeft: "auto", fontSize: 24, fontWeight: 500, color: MUTED }}>{SITE.domain}</div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Poppins", data: extraBold, weight: 800, style: "normal" },
        { name: "Poppins", data: semiBold, weight: 600, style: "normal" },
        { name: "Poppins", data: medium, weight: 500, style: "normal" },
      ],
    },
  );
}
