import { TimeseriesChart } from "@/components/charts/TimeseriesChart";
import { PngExportButton } from "@/components/ui/PngExportButton";
import { getT } from "@/lib/i18n-server";
import type { TimePoint } from "@/lib/api";

/** Monthly sentiment timeline from 2022 — the arc of global IKN perception. */
export function IKNTimeline({ data }: { data: TimePoint[] }) {
  const t = getT();
  return (
    <div className="nusawatch-card p-5">
      <div className="mb-1 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold">{t("chart.ikn.title")}</h3>
          <p className="text-xs text-text-muted">{t("chart.ikn.subtitle")}</p>
        </div>
        {data.length > 0 && (
          <PngExportButton
            targetId="chart-ikn-timeline"
            filename="nusawatch-ikn-timeline"
          />
        )}
      </div>
      {data.length ? (
        <div id="chart-ikn-timeline" className="mt-2">
          <TimeseriesChart
            data={data}
            metric="avg_tone"
            color="var(--surge-purple)"
            label="IKN sentiment"
          />
        </div>
      ) : (
        <div className="flex h-[260px] items-center justify-center text-sm text-text-muted">
          No IKN timeline data yet.
        </div>
      )}
    </div>
  );
}
