import { TimeseriesChart } from "@/components/charts/TimeseriesChart";
import { PngExportButton } from "@/components/ui/PngExportButton";
import { getT } from "@/lib/i18n-server";
import type { TimePoint } from "@/lib/api";

/** 90-day coverage volume line chart. */
export function CoverageVolumeChart({ data }: { data: TimePoint[] }) {
  const t = getT();
  return (
    <div className="nusawatch-card p-5">
      <div className="mb-1 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold">{t("chart.coverage.title")}</h3>
          <p className="text-xs text-text-muted">{t("chart.coverage.subtitle")}</p>
        </div>
        {data.length > 0 && (
          <PngExportButton
            targetId="chart-coverage-volume"
            filename="nusawatch-coverage-volume"
          />
        )}
      </div>
      {data.length ? (
        <div id="chart-coverage-volume" className="mt-2">
          <TimeseriesChart
            data={data}
            metric="article_count"
            label="Coverage volume"
          />
        </div>
      ) : (
        <EmptyState />
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex h-[260px] items-center justify-center text-sm text-text-muted">
      No snapshot data yet — run the ingestion pipeline.
    </div>
  );
}
