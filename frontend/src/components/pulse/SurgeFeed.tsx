"use client";

import { useState } from "react";
import Link from "next/link";
import {
  getSurgeArticles,
  type Surge,
  type DriverArticle,
} from "@/lib/api";
import { SurgeBadge } from "@/components/ui/SurgeBadge";
import { ToneScore } from "@/components/ui/ToneScore";
import { CountryFlag } from "@/components/ui/CountryFlag";
import { DriverArticleList } from "@/components/ui/DriverArticleList";
import { FreshnessStamp } from "@/components/ui/FreshnessStamp";
import { useT } from "@/lib/i18n-client";

/** A single surge row with an expandable "why" — the articles driving it (#10). */
function SurgeRow({ surge, rank }: { surge: Surge; rank: number }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [articles, setArticles] = useState<DriverArticle[] | null>(null);
  const [loading, setLoading] = useState(false);

  const toggle = async () => {
    const next = !open;
    setOpen(next);
    if (next && articles === null && !loading) {
      setLoading(true);
      try {
        const data = await getSurgeArticles(surge.id);
        setArticles(data.results);
      } catch {
        setArticles([]);
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <li className="rounded-lg border border-border bg-surface-raised">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls={`surge-drivers-${surge.id}`}
        className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left transition-colors hover:bg-surface-overlay/60"
      >
        <span className="flex min-w-0 items-center gap-2">
          <span className="data-num w-5 shrink-0 text-text-muted">{rank}</span>
          <span className="truncate text-sm capitalize text-text-primary">
            {surge.topic_query}
          </span>
          {surge.primary_country && <CountryFlag code={surge.primary_country} />}
        </span>
        <span className="flex shrink-0 items-center gap-2">
          <ToneScore value={surge.avg_tone} />
          <SurgeBadge ratio={surge.surge_ratio} />
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`text-text-muted transition-transform ${open ? "rotate-180" : ""}`}
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </span>
      </button>

      {open && (
        <div
          id={`surge-drivers-${surge.id}`}
          className="border-t border-border px-3 py-2"
        >
          <div className="eyebrow mb-2 text-text-muted">
            {t("panel.surge.driving")}
          </div>
          {loading && (
            <div className="space-y-1.5">
              <div className="skeleton h-3 w-full" />
              <div className="skeleton h-3 w-4/5" />
            </div>
          )}
          {!loading && articles && (
            <DriverArticleList
              articles={articles}
              emptyText="No sample articles available for this surge."
            />
          )}
        </div>
      )}
    </li>
  );
}

/** Ranked list of surging topics. Used full-page and as the homepage sidebar. */
export function SurgeFeed({
  surges,
  compact = false,
  mostRecent = null,
}: {
  surges: Surge[];
  compact?: boolean;
  mostRecent?: Surge | null;
}) {
  const t = useT();
  if (!surges.length) {
    return (
      <div className="rounded-lg border border-border bg-surface-raised px-3 py-4 text-sm text-text-muted">
        {t("surge.quiet")}
        {mostRecent && (
          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border pt-3 text-xs">
            <span className="text-text-muted">{t("surge.last")}:</span>
            <span className="capitalize text-text-secondary">
              {mostRecent.topic_query}
            </span>
            {mostRecent.primary_country && (
              <CountryFlag code={mostRecent.primary_country} />
            )}
            <SurgeBadge ratio={mostRecent.surge_ratio} />
            <FreshnessStamp iso={mostRecent.detected_at} />
          </div>
        )}
      </div>
    );
  }
  return (
    <ol className="space-y-2">
      {surges.slice(0, compact ? 5 : 10).map((s, i) => (
        <SurgeRow key={s.id} surge={s} rank={i + 1} />
      ))}
      {compact && (
        <li className="pt-1 text-right">
          <Link href="/pulse" className="text-xs text-signal-blue hover:underline">
            → Full Pulse view
          </Link>
        </li>
      )}
    </ol>
  );
}
