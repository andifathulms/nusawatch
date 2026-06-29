import { formatSurge } from "@/lib/utils";

/** "↑ 3.2x" surge indicator. */
export function SurgeBadge({ ratio }: { ratio: number }) {
  return (
    <span className="data-num inline-flex items-center gap-1 rounded-full border border-surge-purple/40 bg-surge-purple/10 px-2 py-0.5 text-xs font-medium text-surge-purple">
      ↑ {formatSurge(ratio)}
    </span>
  );
}
