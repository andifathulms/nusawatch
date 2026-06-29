import {
  getPulseExtremes,
  getPulseHeatmap,
  getPulseSurges,
} from "@/lib/api";
import { PulseBoard } from "@/components/pulse/PulseBoard";
import { WorldHeatmap } from "@/components/pulse/WorldHeatmap";
import { SentimentExtremes } from "@/components/pulse/SentimentExtremes";

// Re-render at most every 15 minutes; the client also refreshes on that cadence.
export const revalidate = 900;

export const metadata = {
  title: "PulseBoard — Sorot",
  description: "Real-time global media surge radar, driven by data not editors.",
};

export default async function PulsePage() {
  const [surges, heatmap, extremes] = await Promise.all([
    getPulseSurges().catch(() => ({ results: [] })),
    getPulseHeatmap().catch(() => ({ results: [] })),
    getPulseExtremes().catch(() => ({ most_positive: null, most_negative: null })),
  ]);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl">PulseBoard</h1>
        <p className="mt-1 text-sm text-text-secondary">
          What&apos;s surging in the world&apos;s media right now — auto-refreshes
          every 15 minutes.
        </p>
      </header>

      <SentimentExtremes
        positive={extremes.most_positive}
        negative={extremes.most_negative}
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <PulseBoard initialSurges={surges.results} />
        <WorldHeatmap points={heatmap.results} />
      </div>
    </div>
  );
}
