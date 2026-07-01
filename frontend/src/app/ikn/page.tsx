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
import { PageHeader } from "@/components/ui/PageHeader";
import { getT } from "@/lib/i18n-server";

export const revalidate = 900;

export const metadata = {
  title: "IKN Watch — NusaWatch",
  description: "Global media perception of Ibu Kota Nusantara (IKN) since 2022.",
};

export default async function IKNPage() {
  const t = getT();
  const [summary, history, framing, articles] = await Promise.all([
    getIKNSummary().catch(() => null),
    getIKNSentimentHistory().catch(() => ({ results: [] })),
    getIKNFraming().catch(() => ({ frames: [], total: 0 })),
    getIKNArticles(10).catch(() => ({ results: [] })),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t("page.ikn.eyebrow")}
        title={t("page.ikn.title")}
        description={t("page.ikn.desc")}
      />

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard
          label={t("stat.tone30d")}
          value={summary?.avg_tone_30d ?? "—"}
          accent={
            (summary?.avg_tone_30d ?? 0) >= 0 ? "green" : "red"
          }
        />
        <StatCard
          label={t("stat.articles30d")}
          value={formatNumber(summary?.articles_30d ?? 0)}
          accent="blue"
        />
        <StatCard
          label={t("stat.frames")}
          value={framing.frames.filter((f) => f.count).length}
          accent="amber"
        />
        <StatCard
          label={t("stat.samples")}
          value={articles.results.length}
          accent="cyan"
        />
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
