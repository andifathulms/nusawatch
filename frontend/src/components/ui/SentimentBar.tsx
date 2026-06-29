import { getToneColor, sentimentDotPosition } from "@/lib/utils";

type SentimentBarProps = { value: number; className?: string };

/** Signature element: a glowing dot on a red→amber→green gradient track.
 *  Dot position = ((value + 10) / 20) * 100. */
export function SentimentBar({ value, className = "" }: SentimentBarProps) {
  const left = sentimentDotPosition(value);
  const toneColor = getToneColor(value);

  return (
    <span
      className={`relative inline-block h-2 rounded-full ${className}`}
      style={{ background: "var(--sentiment-track)" }}
      role="meter"
      aria-valuenow={value}
      aria-valuemin={-10}
      aria-valuemax={10}
    >
      <span
        className={`absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-void ${toneColor}`}
        style={{
          left: `${left}%`,
          backgroundColor: "currentColor",
          boxShadow: "0 0 8px currentColor",
        }}
      />
    </span>
  );
}
