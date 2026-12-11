import { ImageResponse } from "next/og";
import { SITE } from "@/lib/sites";
import { LOGO_DATA_URL, logoHeight } from "@/lib/logo-file";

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
        { }
        <img src={LOGO_DATA_URL} width={132} height={logoHeight(132)} alt="" />
      </div>
    ),
    size,
  );
}
