import { SentimentBar } from "@/components/ui/SentimentBar";
import { ToneScore } from "@/components/ui/ToneScore";
import { formatTone } from "@/lib/utils";
import { toneBandLabel } from "@/lib/gdelt";

/** Big tone score display: 7-day rolling tone vs 30-day average. */
export function SentimentGauge({
  tone7d,
  tone30d,
}: {
  tone7d: number | null;
  tone30d: number | null;
}) {
  const delta =
    tone7d !== null && tone30d !== null ? tone7d - tone30d : null;

  return (
    <div className="sorot-card p-6">
      <div className="text-xs uppercase tracking-wide text-text-secondary">
        Indonesia in the world&apos;s eyes
      </div>
      <div className="mt-3 flex items-end gap-4">
        <span className="data-num text-6xl font-medium">
          <ToneScore value={tone7d} />
        </span>
        <div className="pb-2 text-sm text-text-secondary">
          {tone7d !== null ? toneBandLabel(tone7d) : "No data"}
          <div className="text-xs text-text-muted">7-day rolling tone</div>
        </div>
      </div>
      <div className="mt-5">
        <SentimentBar value={tone7d ?? 0} className="w-full" />
        <div className="mt-2 flex justify-between text-xs text-text-muted">
          <span>−10 negative</span>
          <span>neutral</span>
          <span>+10 positive</span>
        </div>
      </div>
      {delta !== null && (
        <div className="mt-4 text-sm text-text-secondary">
          {delta > 0 ? "↑" : delta < 0 ? "↓" : "→"} {formatTone(delta)} vs 30-day
          average ({formatTone(tone30d)})
        </div>
      )}
    </div>
  );
}
