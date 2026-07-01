import { WorldVolumeMap } from "@/components/charts/MapLoader";
import { getT } from "@/lib/i18n-server";
import type { SourceCountry } from "@/lib/api";

/** World choropleth: which countries cover Indonesia most this week. */
export function SourceCountryMap({ sources }: { sources: SourceCountry[] }) {
  const t = getT();
  const points = sources.map((s) => ({ country: s.country, volume: s.count }));
  return (
    <div className="nusawatch-card p-5">
      <h3 className="mb-1 text-sm font-semibold">{t("section.sources.title")}</h3>
      <p className="mb-3 text-xs text-text-muted">
        {t("section.sources.subtitle")}
      </p>
      {points.length ? (
        <div
          role="img"
          aria-label={`World map of source countries by article volume. Top: ${points
            .slice(0, 5)
            .map((p) => `${p.country} ${p.volume}`)
            .join(", ")}.`}
        >
          <WorldVolumeMap points={points} />
        </div>
      ) : (
        <div className="flex h-[360px] items-center justify-center text-sm text-text-muted">
          No source data yet.
        </div>
      )}
    </div>
  );
}
