import {
  getIndonesiaLanguages,
  getIndonesiaSentimentHistory,
  getIndonesiaSources,
  getIndonesiaSummary,
  getLanguageSentiment,
  getMovers,
  getOutlets,
  getToneDistribution,
  getFreshness,
} from "@/lib/api";
import { StatCard } from "@/components/ui/StatCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { LiveBadge } from "@/components/ui/LiveBadge";
import { FreshnessStamp } from "@/components/ui/FreshnessStamp";
import { formatNumber } from "@/lib/utils";
import { getT } from "@/lib/i18n-server";
import { SentimentGauge } from "./SentimentGauge";
import { CoverageVolumeChart } from "./CoverageVolumeChart";
import { SourceCountryMap } from "./SourceCountryMap";
import { TopicDonut } from "./TopicDonut";
import { LanguageBreakdown } from "./LanguageBreakdown";
import { IntelligencePanels } from "./IntelligencePanels";
import { MoversPanel } from "./MoversPanel";
import { WatchlistStrip } from "@/components/ui/WatchlistStrip";

const INTEL_RANGE = 90;
const EMPTY_DISTRIBUTION = {
  buckets: [],
  total: 0,
  mean: null,
  share_positive: null,
  share_negative: null,
};

/** Homepage hero section — the flagship Indonesia Global Lens. Server component. */
export async function IndonesiaLens() {
  const t = getT();
  const [
    summary,
    history,
    sources,
    languages,
    langTone,
    outlets,
    distribution,
    movers,
    freshness,
  ] = await Promise.all([
    getIndonesiaSummary().catch(() => null),
    getIndonesiaSentimentHistory(90).catch(() => ({ results: [] })),
    getIndonesiaSources(7).catch(() => ({ results: [] })),
    getIndonesiaLanguages(7).catch(() => ({ results: [] })),
    getLanguageSentiment(INTEL_RANGE).catch(() => ({ results: [] })),
    getOutlets(INTEL_RANGE, 12).catch(() => ({ results: [] })),
    getToneDistribution(INTEL_RANGE).catch(() => EMPTY_DISTRIBUTION),
    getMovers(7).catch(() => ({ accelerating: [], cooling: [], window_days: 7 })),
    getFreshness().catch(() => null),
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
            {t("hero.eyebrow")}
          </span>
          <LiveBadge />
          {freshness?.as_of && <FreshnessStamp iso={freshness.as_of} />}
        </div>
        <h1 className="mt-2 max-w-3xl text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
          {t("hero.titlePre")}{" "}
          <span className="text-gradient">{t("hero.country")}</span>
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-text-secondary">
          {t("hero.desc")}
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
            label={t("stat.articles7d")}
            value={formatNumber(summary.volume.articles_7d)}
            spark={volumeSeries.slice(-7)}
            accent="blue"
          />
          <StatCard
            label={t("stat.articles30d")}
            value={formatNumber(summary.volume.articles_30d)}
            spark={volumeSeries.slice(-30)}
            accent="cyan"
          />
          <StatCard
            label={t("stat.articles90d")}
            value={formatNumber(summary.volume.articles_90d)}
            spark={volumeSeries}
            accent="purple"
          />
          <StatCard
            label={t("stat.trackedTopics")}
            value={formatNumber(summary.topic_breakdown.length)}
            hint={t("stat.watchedKeywords")}
            accent="green"
          />
        </div>
      </div>

      <MoversPanel
        accelerating={movers.accelerating}
        cooling={movers.cooling}
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <SourceCountryMap sources={sources.results} />
        <TopicDonut topics={summary.topic_breakdown} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <CoverageVolumeChart data={history.results} />
        <LanguageBreakdown languages={languages.results} />
      </div>

      {/* Intelligence layer (#7 #8 #9) with a shared, adjustable time range */}
      <IntelligencePanels
        initial={{
          languages: langTone.results,
          outlets: outlets.results,
          distribution,
        }}
        initialRange={INTEL_RANGE}
      />
    </section>
  );
}
