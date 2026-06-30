"use client";

import { useState } from "react";
import Link from "next/link";
import {
  getSurgeArticles,
  type Surge,
  type SurgeArticle,
} from "@/lib/api";
import { SurgeBadge } from "@/components/ui/SurgeBadge";
import { ToneScore } from "@/components/ui/ToneScore";
import { CountryFlag } from "@/components/ui/CountryFlag";

/** A single surge row with an expandable "why" — the articles driving it (#10). */
function SurgeRow({ surge, rank }: { surge: Surge; rank: number }) {
  const [open, setOpen] = useState(false);
  const [articles, setArticles] = useState<SurgeArticle[] | null>(null);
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
        <div className="border-t border-border px-3 py-2">
          <div className="eyebrow mb-2 text-text-muted">
            Driving this surge
          </div>
          {loading && (
            <div className="space-y-1.5">
              <div className="skeleton h-3 w-full" />
              <div className="skeleton h-3 w-4/5" />
            </div>
          )}
          {!loading && articles && articles.length === 0 && (
            <div className="text-xs text-text-muted">
              No sample articles available for this surge.
            </div>
          )}
          {!loading && articles && articles.length > 0 && (
            <ul className="space-y-1.5">
              {articles.map((a, i) => (
                <li key={`${a.url}-${i}`} className="flex items-center gap-2">
                  <ToneScore value={a.tone} />
                  <a
                    href={a.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-w-0 flex-1 truncate text-xs text-signal-blue transition-colors hover:text-signal-blue-bright"
                    title={a.url}
                  >
                    {a.domain || a.url}
                  </a>
                  <span className="shrink-0 text-[10px] text-text-muted">
                    {a.date}
                  </span>
                </li>
              ))}
            </ul>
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
}: {
  surges: Surge[];
  compact?: boolean;
}) {
  if (!surges.length) {
    return (
      <div className="text-sm text-text-muted">
        No surges detected right now. The detector compares the last 6 hours to a
        7-day baseline (2x threshold).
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
