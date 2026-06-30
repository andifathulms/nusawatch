import { formatSurge } from "@/lib/utils";

/** "↑ 3.2x" surge indicator. Intensity scales the glow above 3x. */
export function SurgeBadge({ ratio }: { ratio: number }) {
  const hot = ratio >= 3;
  return (
    <span
      className={`data-num inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium ${
        hot
          ? "border-surge-purple/50 bg-surge-purple/15 text-surge-purple shadow-[0_0_12px_-2px_var(--surge-purple)]"
          : "border-surge-purple/30 bg-surge-purple/10 text-surge-purple"
      }`}
    >
      ↑ {formatSurge(ratio)}
    </span>
  );
}
