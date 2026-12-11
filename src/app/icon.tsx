import { ImageResponse } from "next/og";
import { LOGO_DATA_URL, logoHeight } from "@/lib/logo-file";

/* The favicon: this site's flame artwork on a transparent square. */
export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
        { }
        <img src={LOGO_DATA_URL} width={64} height={logoHeight(64)} alt="" />
      </div>
    ),
    size,
  );
}
