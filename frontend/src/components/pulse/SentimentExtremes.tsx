import type { Extreme } from "@/lib/api";
import { ToneScore } from "@/components/ui/ToneScore";
import { formatNumber } from "@/lib/utils";

function ExtremeCard({
  title,
  extreme,
  accent,
  icon,
}: {
  title: string;
  extreme: Extreme | null;
  accent: string;
  icon: string;
}) {
  return (
    <div className="nusawatch-card nusawatch-card-hover p-5">
      <div
        className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide"
        style={{ color: accent }}
      >
        <span>{icon}</span>
        {title}
      </div>
      {extreme ? (
        <>
          <div className="mt-2 text-lg font-semibold capitalize text-text-primary">
            {extreme.topic}
          </div>
          <div className="mt-1 flex items-center gap-3 text-sm text-text-secondary">
            <ToneScore value={extreme.avg_tone} showBar />
            <span>{formatNumber(extreme.article_count)} articles</span>
          </div>
        </>
      ) : (
        <div className="mt-2 text-sm text-text-muted">No data.</div>
      )}
    </div>
  );
}

/** Most positive + most negative trending story right now. */
export function SentimentExtremes({
  positive,
  negative,
}: {
  positive: Extreme | null;
  negative: Extreme | null;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <ExtremeCard title="Most positive" extreme={positive} accent="var(--pulse-green)" icon="▲" />
      <ExtremeCard title="Most negative" extreme={negative} accent="var(--danger-red)" icon="▼" />
    </div>
  );
}
