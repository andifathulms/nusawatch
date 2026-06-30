import { WorldVolumeMap } from "@/components/charts/MapLoader";
import type { SourceCountry } from "@/lib/api";

/** World choropleth: which countries cover Indonesia most this week. */
export function SourceCountryMap({ sources }: { sources: SourceCountry[] }) {
  const points = sources.map((s) => ({ country: s.country, volume: s.count }));
  return (
    <div className="nusawatch-card p-5">
      <h3 className="mb-1 text-sm font-semibold">Who covers Indonesia</h3>
      <p className="mb-3 text-xs text-text-muted">
        Source country by article volume, last 7 days
      </p>
      {points.length ? (
        <WorldVolumeMap points={points} />
      ) : (
        <div className="flex h-[360px] items-center justify-center text-sm text-text-muted">
          No source data yet.
        </div>
      )}
    </div>
  );
}
