import { TimeseriesChart } from "@/components/charts/TimeseriesChart";
import type { TimePoint } from "@/lib/api";

/** 90-day coverage volume line chart. */
export function CoverageVolumeChart({ data }: { data: TimePoint[] }) {
  return (
    <div className="nusawatch-card p-5">
      <h3 className="mb-1 text-sm font-semibold">Coverage volume — 90 days</h3>
      <p className="mb-3 text-xs text-text-muted">
        Daily article count mentioning Indonesia
      </p>
      {data.length ? (
        <TimeseriesChart
          data={data}
          metric="article_count"
          label="Coverage volume"
        />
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
