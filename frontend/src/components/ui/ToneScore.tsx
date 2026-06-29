import { formatTone, getToneColor } from "@/lib/utils";
import { SentimentBar } from "./SentimentBar";

type ToneScoreProps = { value: number | null; showBar?: boolean };

/** Color-coded tone number. Always use this — never render tone as plain text. */
export function ToneScore({ value, showBar = false }: ToneScoreProps) {
  if (value === null) {
    return <span className="data-num text-text-muted">—</span>;
  }
  return (
    <span className="inline-flex items-center gap-2">
      <span className={`data-num font-medium ${getToneColor(value)}`}>
        {formatTone(value)}
      </span>
      {showBar && <SentimentBar value={value} className="w-24" />}
    </span>
  );
}
