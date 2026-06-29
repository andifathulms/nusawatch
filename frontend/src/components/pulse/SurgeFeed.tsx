import Link from "next/link";
import type { Surge } from "@/lib/api";
import { SurgeBadge } from "@/components/ui/SurgeBadge";
import { ToneScore } from "@/components/ui/ToneScore";
import { CountryFlag } from "@/components/ui/CountryFlag";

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
        <li
          key={s.id}
          className="flex items-center justify-between gap-2 rounded-lg border border-border bg-surface-raised px-3 py-2"
        >
          <div className="flex min-w-0 items-center gap-2">
            <span className="data-num w-5 text-text-muted">{i + 1}</span>
            <span className="truncate text-sm capitalize text-text-primary">
              {s.topic_query}
            </span>
            {s.primary_country && <CountryFlag code={s.primary_country} />}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <ToneScore value={s.avg_tone} />
            <SurgeBadge ratio={s.surge_ratio} />
          </div>
        </li>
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
