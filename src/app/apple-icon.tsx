import { ImageResponse } from "next/og";
import { SITE } from "@/lib/sites";
import { FLAME_BASE, FLAME_INNER_BASE, FLAME_INNER_PATH, FLAME_INNER_TOP, FLAME_PATH, FLAME_TOP, FLAME_VIEWBOX } from "@/lib/flame";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: `radial-gradient(circle at 50% 70%, ${SITE.og.appleGround}, #121011 72%)`,
        }}
      >
        <svg width="128" height="116" viewBox={FLAME_VIEWBOX}>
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
      </div>
    ),
    size,
  );
}
