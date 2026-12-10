import { ImageResponse } from "next/og";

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
          background: "radial-gradient(circle at 50% 75%, #5a0f17, #151213 70%)",
        }}
      >
        <svg width="120" height="120" viewBox="0 0 32 32">
          <path
            fill="#ff5a3a"
            d="M16.6 2.2c.6 3.7-1.1 6-3.2 8.3-2.2 2.4-4.9 4.8-4.9 9.2C8.5 25.4 12 29.5 16.4 29.5c4.6 0 8.1-3.6 8.1-8.7 0-3.3-1.4-5.6-2.8-7.6-.3 1.8-1.1 3.2-2.5 4 .3-5.6-.6-11.1-2.6-15z"
          />
          <path
            fill="#ffd9a0"
            d="M16.3 18.2c-1.8 1.7-3.1 3.2-3.1 5.4 0 2.2 1.5 3.9 3.3 3.9 1.9 0 3.3-1.6 3.3-3.7 0-1.7-.9-2.8-1.8-3.8-.2.9-.6 1.5-1.2 1.9.1-1.3-.1-2.6-.5-3.7z"
          />
        </svg>
      </div>
    ),
    size,
  );
}
