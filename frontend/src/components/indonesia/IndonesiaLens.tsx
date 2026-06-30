import {
  getIndonesiaLanguages,
  getIndonesiaSentimentHistory,
  getIndonesiaSources,
  getIndonesiaSummary,
} from "@/lib/api";
import { StatCard } from "@/components/ui/StatCard";
import { formatNumber } from "@/lib/utils";
import { SentimentGauge } from "./SentimentGauge";
import { CoverageVolumeChart } from "./CoverageVolumeChart";
import { SourceCountryMap } from "./SourceCountryMap";
import { TopicDonut } from "./TopicDonut";
import { LanguageBreakdown } from "./LanguageBreakdown";

/** Homepage hero section — the flagship Indonesia Global Lens. Server component. */
export async function IndonesiaLens() {
  const [summary, history, sources, languages] = await Promise.all([
    getIndonesiaSummary().catch(() => null),
    getIndonesiaSentimentHistory(90).catch(() => ({ results: [] })),
    getIndonesiaSources(7).catch(() => ({ results: [] })),
    getIndonesiaLanguages(7).catch(() => ({ results: [] })),
  ]);

  if (!summary) {
    return (
      <div className="sorot-card p-6 text-sm text-text-muted">
        Backend unavailable. Start the API with <code>docker compose up</code>.
      </div>
    );
  }

  return (
    <section className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <SentimentGauge
            tone7d={summary.sentiment.tone_7d}
            tone30d={summary.sentiment.tone_30d}
          />
        </div>
        <div className="grid grid-cols-2 gap-4 lg:col-span-2">
          <StatCard
            label="Articles · 7d"
            value={formatNumber(summary.volume.articles_7d)}
          />
          <StatCard
            label="Articles · 30d"
            value={formatNumber(summary.volume.articles_30d)}
          />
          <StatCard
            label="Articles · 90d"
            value={formatNumber(summary.volume.articles_90d)}
          />
          <StatCard
            label="Tracked topics"
            value={formatNumber(summary.topic_breakdown.length)}
          />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <SourceCountryMap sources={sources.results} />
        <TopicDonut topics={summary.topic_breakdown} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <CoverageVolumeChart data={history.results} />
        <LanguageBreakdown languages={languages.results} />
      </div>
    </section>
  );
}
