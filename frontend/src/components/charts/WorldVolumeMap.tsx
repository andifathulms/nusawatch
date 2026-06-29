"use client";

import { CircleMarker, MapContainer, TileLayer, Tooltip } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { resolveCentroid } from "@/lib/centroids";

type Point = { country: string; volume: number; avg_tone?: number | null };

/** Choropleth-style coverage map on CartoDB Dark Matter tiles (key decision:
 *  Dark Matter only). Circle radius encodes volume; color encodes sentiment
 *  when provided, else a blue volume scale. */
export function WorldVolumeMap({
  points,
  colorByTone = false,
  height = 360,
}: {
  points: Point[];
  colorByTone?: boolean;
  height?: number;
}) {
  const maxVol = Math.max(1, ...points.map((p) => p.volume));

  return (
    <div className="overflow-hidden rounded-xl border border-border" style={{ height }}>
      <MapContainer
        center={[10, 90]}
        zoom={2}
        minZoom={1}
        scrollWheelZoom={false}
        style={{ height: "100%", width: "100%", background: "var(--void)" }}
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; OpenStreetMap &copy; CARTO'
        />
        {points.map((p) => {
          const c = resolveCentroid(p.country);
          if (!c) return null;
          const radius = 4 + (p.volume / maxVol) * 22;
          const tone = p.avg_tone ?? 0;
          const color =
            colorByTone && p.avg_tone != null
              ? toneHex(tone)
              : "var(--signal-blue)";
          return (
            <CircleMarker
              key={p.country}
              center={c}
              radius={radius}
              pathOptions={{ color, fillColor: color, fillOpacity: 0.55, weight: 1 }}
            >
              <Tooltip>
                <span className="data-num">
                  {p.country}: {p.volume}
                  {p.avg_tone != null ? ` · tone ${p.avg_tone.toFixed(1)}` : ""}
                </span>
              </Tooltip>
            </CircleMarker>
          );
        })}
      </MapContainer>
    </div>
  );
}

// Inline hex (Leaflet can't read CSS vars) — diverging red→gray→green.
function toneHex(v: number): string {
  if (v >= 3) return "#22c55e";
  if (v >= 0) return "#f59e0b";
  if (v >= -3) return "#fb923c";
  return "#ef4444";
}
