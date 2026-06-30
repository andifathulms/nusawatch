import {
  getIndonesiaLanguages,
  getIndonesiaSentimentHistory,
  getIndonesiaSources,
  getIndonesiaSummary,
  getLanguageSentiment,
  getOutlets,
} from "@/lib/api";
import { StatCard } from "@/components/ui/StatCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { LiveBadge } from "@/components/ui/LiveBadge";
import { formatNumber } from "@/lib/utils";
import { SentimentGauge } from "./SentimentGauge";
import { CoverageVolumeChart } from "./CoverageVolumeChart";
import { SourceCountryMap } from "./SourceCountryMap";
import { TopicDonut } from "./TopicDonut";
import { LanguageBreakdown } from "./LanguageBreakdown";
import { LanguageSentiment } from "./LanguageSentiment";
import { OutletBias } from "./OutletBias";
import { WatchlistStrip } from "@/components/ui/WatchlistStrip";

/** Homepage hero section — the flagship Indonesia Global Lens. Server component. */
export async function IndonesiaLens() {
  const [summary, history, sources, languages, langTone, outlets] =
    await Promise.all([
      getIndonesiaSummary().catch(() => null),
      getIndonesiaSentimentHistory(90).catch(() => ({ results: [] })),
      getIndonesiaSources(7).catch(() => ({ results: [] })),
      getIndonesiaLanguages(7).catch(() => ({ results: [] })),
      getLanguageSentiment(90).catch(() => ({ results: [] })),
      getOutlets(90, 12).catch(() => ({ results: [] })),
    ]);

  if (!summary) {
    return (
      <div className="nusawatch-card p-2">
        <EmptyState
          variant="error"
          title="Backend unavailable"
          hint={
            <>
              Couldn&apos;t reach the NusaWatch API. Start it with{" "}
              <code className="rounded bg-surface-raised px-1 py-0.5 text-text-secondary">
                docker compose up
              </code>{" "}
              and refresh.
            </>
          }
        />
      </div>
    );
  }

  // Sparkline series from daily history (oldest → newest).
  const volumeSeries = history.results.map((p) => p.article_count);

  return (
    <section className="animate-in space-y-4">
      {/* Hero band */}
      <div className="relative overflow-hidden rounded-lg border border-border bg-hero p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-3">
          <span className="eyebrow text-signal-blue-bright">
            Global Media Intelligence
          </span>
          <LiveBadge />
        </div>
        <h1 className="mt-2 max-w-3xl text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
          How the world&apos;s media sees{" "}
          <span className="text-gradient">Indonesia</span>
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-text-secondary">
          Real-time sentiment, volume, geography and language of global news
          coverage — analysed across millions of GDELT articles, not headlines.
        </p>
      </div>

      <WatchlistStrip />

      {/* Bento: orb + stats */}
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
            spark={volumeSeries.slice(-7)}
            accent="blue"
          />
          <StatCard
            label="Articles · 30d"
            value={formatNumber(summary.volume.articles_30d)}
            spark={volumeSeries.slice(-30)}
            accent="cyan"
          />
          <StatCard
            label="Articles · 90d"
            value={formatNumber(summary.volume.articles_90d)}
            spark={volumeSeries}
            accent="purple"
          />
          <StatCard
            label="Tracked topics"
            value={formatNumber(summary.topic_breakdown.length)}
            hint="watched keywords"
            accent="green"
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

      {/* Intelligence layer: tone by language (#7) + outlet bias (#8) */}
      <div className="grid gap-4 lg:grid-cols-2">
        <LanguageSentiment data={langTone.results} />
        <OutletBias data={outlets.results} />
      </div>
    </section>
  );
}
