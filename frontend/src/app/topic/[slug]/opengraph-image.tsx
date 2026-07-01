import { ImageResponse } from "next/og";
import { getTopicSearch } from "@/lib/api";

export const runtime = "nodejs";
export const alt = "Topic report — NusaWatch";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const deslug = (slug: string) => decodeURIComponent(slug).replace(/-/g, " ");
const toneHex = (v: number) =>
  v >= 3 ? "#22c55e" : v >= 0 ? "#f59e0b" : v >= -3 ? "#fb923c" : "#ef4444";
const toneBand = (v: number) =>
  v >= 3
    ? "Positive coverage"
    : v >= 0
      ? "Mildly positive"
      : v >= -3
        ? "Mildly negative"
        : "Negative coverage";

export default async function TopicOgImage({
  params,
}: {
  params: { slug: string };
}) {
  const query = deslug(params.slug);
  const report = await getTopicSearch(query).catch(() => null);
  // Mean tone from local snapshot history (momentum doesn't carry tone).
  const toneVals = (report?.local_history ?? [])
    .map((p) => p.avg_tone)
    .filter((v): v is number => v !== null && v !== undefined);
  const tone = toneVals.length
    ? Math.round((toneVals.reduce((a, b) => a + b, 0) / toneVals.length) * 10) / 10
    : null;
  const articles = report?.article_count ?? 0;
  const hex = tone === null ? "#3b82f6" : toneHex(tone);
  const toneStr = tone === null ? "—" : `${tone >= 0 ? "+" : ""}${tone.toFixed(1)}`;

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
          background: `radial-gradient(circle at top right, ${hex}33 0%, #08080b 60%)`,
          color: "#fafafa",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ fontSize: 32, fontWeight: 700, letterSpacing: -1 }}>
            NUSAWATCH
          </div>
          <div
            style={{ width: 12, height: 12, borderRadius: 999, background: "#3b82f6" }}
          />
          <div style={{ fontSize: 24, color: "#5e5e68", marginLeft: 8 }}>
            NarrativeMap
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ fontSize: 30, color: "#a1a1aa" }}>Topic report</div>
          <div
            style={{
              fontSize: 88,
              fontWeight: 700,
              lineHeight: 1.02,
              textTransform: "capitalize",
              maxWidth: 1000,
            }}
          >
            {query}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "flex-end", gap: 48 }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 22, color: "#5e5e68" }}>7-day tone</div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 16 }}>
              <div style={{ fontSize: 76, fontWeight: 700, color: hex }}>
                {toneStr}
              </div>
              <div style={{ fontSize: 28, color: "#a1a1aa" }}>
                {tone === null ? "" : toneBand(tone)}
              </div>
            </div>
          </div>
          {articles > 0 && (
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ fontSize: 22, color: "#5e5e68" }}>Articles</div>
              <div style={{ fontSize: 56, fontWeight: 700 }}>
                {articles.toLocaleString()}
              </div>
            </div>
          )}
          <div
            style={{
              display: "flex",
              marginLeft: "auto",
              fontSize: 22,
              color: "#5e5e68",
            }}
          >
            powered by GDELT
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
