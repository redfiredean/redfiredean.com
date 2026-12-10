import { ImageResponse } from "next/og";

export const alt = "Red Fire Dean";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          padding: 80,
          color: "#efe9e6",
          background:
            "radial-gradient(900px 500px at 10% 0%, rgba(229,20,46,0.45), transparent 70%), radial-gradient(700px 400px at 100% 10%, rgba(255,106,61,0.25), transparent 70%), #141112",
        }}
      >
        <div style={{ display: "flex", fontSize: 28, letterSpacing: 8, color: "#ff6a3d", fontWeight: 700 }}>
          RED FIRE
        </div>
        <div style={{ display: "flex", fontSize: 120, fontWeight: 800, lineHeight: 1, marginTop: 12 }}>
          Dean
        </div>
        <div style={{ display: "flex", fontSize: 40, marginTop: 24, color: "#b9b1ad" }}>
          Games · Content · Reviews
        </div>
      </div>
    ),
    size,
  );
}
