import {
  getPulseExtremes,
  getPulseHeatmap,
  getPulseSurges,
} from "@/lib/api";
import { PulseBoard } from "@/components/pulse/PulseBoard";
import { WorldHeatmap } from "@/components/pulse/WorldHeatmap";
import { SentimentExtremes } from "@/components/pulse/SentimentExtremes";
import { PageHeader } from "@/components/ui/PageHeader";
import { LiveBadge } from "@/components/ui/LiveBadge";
import { getT } from "@/lib/i18n-server";

// Re-render at most every 15 minutes; the client also refreshes on that cadence.
export const revalidate = 900;

export const metadata = {
  title: "PulseBoard — NusaWatch",
  description: "Real-time global media surge radar, driven by data not editors.",
};

export default async function PulsePage() {
  const t = getT();
  const [surges, heatmap, extremes] = await Promise.all([
    getPulseSurges().catch(() => ({ results: [], most_recent: null })),
    getPulseHeatmap().catch(() => ({ results: [] })),
    getPulseExtremes().catch(() => ({ most_positive: null, most_negative: null })),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t("page.pulse.eyebrow")}
        title={t("page.pulse.title")}
        description={t("page.pulse.desc")}
        action={<LiveBadge />}
      />

      <SentimentExtremes
        positive={extremes.most_positive}
        negative={extremes.most_negative}
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <PulseBoard
          initialSurges={surges.results}
          initialMostRecent={surges.most_recent}
        />
        <WorldHeatmap points={heatmap.results} />
      </div>
    </div>
  );
}
