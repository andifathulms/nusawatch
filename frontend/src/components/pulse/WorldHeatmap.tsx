import { WorldVolumeMap } from "@/components/charts/MapLoader";
import type { HeatPoint } from "@/lib/api";

/** Real-time world heatmap colored by sentiment (green/amber/red). */
export function WorldHeatmap({ points }: { points: HeatPoint[] }) {
  return (
    <div className="nusawatch-card p-5">
      <h3 className="mb-1 text-sm font-semibold">World heatmap</h3>
      <p className="mb-3 text-xs text-text-muted">
        Where news is being generated, colored by sentiment · last 24h
      </p>
      {points.length ? (
        <WorldVolumeMap
          points={points.map((p) => ({
            country: p.country,
            volume: p.volume,
            avg_tone: p.avg_tone,
          }))}
          colorByTone
        />
      ) : (
        <div className="flex h-[360px] items-center justify-center text-sm text-text-muted">
          No heatmap data yet.
        </div>
      )}
    </div>
  );
}
