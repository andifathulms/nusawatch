import { ImageResponse } from "next/og";

export const runtime = "nodejs";
export const alt = "NusaWatch — Global Media Intelligence";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          background:
            "radial-gradient(circle at top left, #12294a 0%, #08080b 60%)",
          color: "#fafafa",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ fontSize: 34, fontWeight: 700, letterSpacing: -1 }}>
            NUSAWATCH
          </div>
          <div
            style={{ width: 14, height: 14, borderRadius: 999, background: "#3b82f6" }}
          />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 68, fontWeight: 700, lineHeight: 1.05, maxWidth: 900 }}>
            How the world&apos;s media sees Indonesia
          </div>
          <div style={{ fontSize: 30, color: "#a1a1aa", maxWidth: 880 }}>
            Real-time sentiment, volume, geography and language of global news
            coverage.
          </div>
        </div>

        <div style={{ display: "flex", fontSize: 24, color: "#5e5e68" }}>
          Global media coverage intelligence · powered by GDELT
        </div>
      </div>
    ),
    { ...size },
  );
}
