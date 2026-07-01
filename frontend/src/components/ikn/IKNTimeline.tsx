import { TimeseriesChart } from "@/components/charts/TimeseriesChart";
import type { TimePoint } from "@/lib/api";

/** Monthly sentiment timeline from 2022 — the arc of global IKN perception. */
export function IKNTimeline({ data }: { data: TimePoint[] }) {
  return (
    <div className="nusawatch-card p-5">
      <h3 className="mb-1 text-sm font-semibold">IKN sentiment timeline</h3>
      <p className="mb-3 text-xs text-text-muted">
        Tone of Nusantara / IKN coverage since 2022
      </p>
      {data.length ? (
        <TimeseriesChart
          data={data}
          metric="avg_tone"
          color="var(--surge-purple)"
          label="IKN sentiment"
        />
      ) : (
        <div className="flex h-[260px] items-center justify-center text-sm text-text-muted">
          No IKN timeline data yet.
        </div>
      )}
    </div>
  );
}
