import {
  getIKNArticles,
  getIKNFraming,
  getIKNSentimentHistory,
  getIKNSummary,
} from "@/lib/api";
import { StatCard } from "@/components/ui/StatCard";
import { formatNumber } from "@/lib/utils";
import { IKNTimeline } from "@/components/ikn/IKNTimeline";
import { FramingBreakdown } from "@/components/ikn/FramingBreakdown";
import { ArticleSamples } from "@/components/ikn/ArticleSamples";
import { SourceCountryMap } from "@/components/indonesia/SourceCountryMap";

export const revalidate = 900;

export const metadata = {
  title: "IKN Watch — Sorot",
  description: "Global media perception of Ibu Kota Nusantara (IKN) since 2022.",
};

export default async function IKNPage() {
  const [summary, history, framing, articles] = await Promise.all([
    getIKNSummary().catch(() => null),
    getIKNSentimentHistory().catch(() => ({ results: [] })),
    getIKNFraming().catch(() => ({ frames: [], total: 0 })),
    getIKNArticles(10).catch(() => ({ results: [] })),
  ]);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl">IKN Watch</h1>
        <p className="mt-1 text-sm text-text-secondary">
          How the world&apos;s media covers Ibu Kota Nusantara — the new
          Indonesian capital.
        </p>
      </header>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Tone · 30d" value={summary?.avg_tone_30d ?? "—"} />
        <StatCard
          label="Articles · 30d"
          value={formatNumber(summary?.articles_30d ?? 0)}
        />
        <StatCard label="Frames" value={framing.frames.filter((f) => f.count).length} />
        <StatCard label="Samples" value={articles.results.length} />
      </div>

      <IKNTimeline data={history.results} />

      <div className="grid gap-4 lg:grid-cols-2">
        <FramingBreakdown frames={framing.frames} total={framing.total} />
        <SourceCountryMap sources={summary?.sources ?? []} />
      </div>

      <ArticleSamples articles={articles.results} />
    </div>
  );
}
