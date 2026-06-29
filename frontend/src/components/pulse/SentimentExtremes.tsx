import type { Extreme } from "@/lib/api";
import { ToneScore } from "@/components/ui/ToneScore";
import { formatNumber } from "@/lib/utils";

function ExtremeCard({
  title,
  extreme,
  accent,
}: {
  title: string;
  extreme: Extreme | null;
  accent: string;
}) {
  return (
    <div className="sorot-card p-5">
      <div className="text-xs uppercase tracking-wide" style={{ color: accent }}>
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
      <ExtremeCard title="Most positive" extreme={positive} accent="var(--pulse-green)" />
      <ExtremeCard title="Most negative" extreme={negative} accent="var(--danger-red)" />
    </div>
  );
}
