import { getWeeklyDigest, type WeeklyDigest } from "@/lib/api";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { ToneScore } from "@/components/ui/ToneScore";
import { MomentumBadge } from "@/components/ui/MomentumBadge";
import { FreshnessStamp } from "@/components/ui/FreshnessStamp";
import { EmptyState } from "@/components/ui/EmptyState";
import { getT } from "@/lib/i18n-server";
import { formatNumber, formatTone, topicSlug } from "@/lib/utils";
import Link from "next/link";

export const metadata = {
  title: "Weekly Digest — NusaWatch",
  description: "An auto-generated weekly summary of Indonesia's media coverage.",
};

type TFn = ReturnType<typeof getT>;

function ExtremeCard({
  label,
  name,
  tone,
  href,
}: {
  label: string;
  name: string;
  tone: number | null;
  href?: string;
}) {
  const inner = (
    <div className="nusawatch-card nusawatch-card-hover h-full p-4">
      <div className="eyebrow">{label}</div>
      <div className="mt-1.5 flex items-center justify-between gap-2">
        <span className="truncate text-sm capitalize text-text-primary">{name}</span>
        <ToneScore value={tone} />
      </div>
    </div>
  );
  return href ? (
    <Link href={href} className="block">
      {inner}
    </Link>
  ) : (
    inner
  );
}

function Digest({ d, t }: { d: WeeklyDigest; t: TFn }) {
  const h = d.headline;
  const narrative = t("digest.narrative", {
    tone: formatTone(h.tone_7d),
    articles: formatNumber(h.articles_7d),
    trend: h.volume_trend ? t(`momentum.${h.volume_trend}`) : "—",
    change:
      h.volume_change_pct === null
        ? "—"
        : `${h.volume_change_pct > 0 ? "+" : ""}${h.volume_change_pct}%`,
    surges: h.active_surges,
  });

  return (
    <div className="space-y-6">
      {/* Narrative summary */}
      <div className="relative overflow-hidden rounded-lg border border-border bg-hero p-6 sm:p-8">
        <p className="max-w-3xl text-lg leading-relaxed text-text-primary">
          {narrative}
        </p>
      </div>

      {/* Headline metrics */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard
          label={t("digest.headline.tone")}
          value={<ToneScore value={h.tone_7d} />}
          accent={(h.tone_7d ?? 0) >= 0 ? "green" : "red"}
        />
        <StatCard
          label={t("digest.headline.articles")}
          value={formatNumber(h.articles_7d)}
          accent="blue"
        />
        <StatCard
          label={t("digest.headline.volume")}
          value={
            <span className="data-num">
              {h.volume_change_pct === null
                ? "—"
                : `${h.volume_change_pct > 0 ? "+" : ""}${h.volume_change_pct}%`}
            </span>
          }
          accent="cyan"
        />
        <StatCard
          label={t("digest.headline.surges")}
          value={formatNumber(h.active_surges)}
          accent="purple"
        />
      </div>

      {/* Movers */}
      {(d.accelerating.length > 0 || d.cooling.length > 0) && (
        <div className="nusawatch-card p-5">
          <h3 className="eyebrow mb-3">{t("digest.section.movers")}</h3>
          <div className="flex flex-wrap gap-2">
            {[...d.accelerating, ...d.cooling].map((m) => (
              <Link
                key={m.topic}
                href={`/topic/${topicSlug(m.topic)}`}
                className="chip gap-2 capitalize hover:border-signal-blue hover:text-text-primary"
              >
                {m.topic}
                <MomentumBadge momentum={m} showWord={false} />
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Extremes */}
      <div>
        <h3 className="eyebrow mb-3">{t("digest.section.extremes")}</h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {d.most_positive_topic && (
            <ExtremeCard
              label={t("digest.mostPositiveTopic")}
              name={d.most_positive_topic.topic}
              tone={d.most_positive_topic.avg_tone}
              href={`/topic/${topicSlug(d.most_positive_topic.topic)}`}
            />
          )}
          {d.most_negative_topic && (
            <ExtremeCard
              label={t("digest.mostNegativeTopic")}
              name={d.most_negative_topic.topic}
              tone={d.most_negative_topic.avg_tone}
              href={`/topic/${topicSlug(d.most_negative_topic.topic)}`}
            />
          )}
          {d.most_positive_language && (
            <ExtremeCard
              label={t("digest.mostPositiveLanguage")}
              name={d.most_positive_language.language}
              tone={d.most_positive_language.avg_tone}
            />
          )}
          {d.most_negative_language && (
            <ExtremeCard
              label={t("digest.mostNegativeLanguage")}
              name={d.most_negative_language.language}
              tone={d.most_negative_language.avg_tone}
            />
          )}
          {d.most_positive_outlet && (
            <ExtremeCard
              label={t("digest.mostPositiveOutlet")}
              name={d.most_positive_outlet.domain}
              tone={d.most_positive_outlet.avg_tone}
            />
          )}
          {d.most_negative_outlet && (
            <ExtremeCard
              label={t("digest.mostNegativeOutlet")}
              name={d.most_negative_outlet.domain}
              tone={d.most_negative_outlet.avg_tone}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default async function DigestPage() {
  const t = getT();
  const digest = await getWeeklyDigest().catch(() => null);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t("page.digest.eyebrow")}
        title={t("page.digest.title")}
        description={t("page.digest.desc")}
        action={digest?.as_of ? <FreshnessStamp iso={digest.as_of} /> : null}
      />
      {digest ? (
        <Digest d={digest} t={t} />
      ) : (
        <div className="nusawatch-card p-2">
          <EmptyState variant="error" title={t("digest.empty")} />
        </div>
      )}
    </div>
  );
}
