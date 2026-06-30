"use client";

import type { Momentum } from "@/lib/api";
import { useT } from "@/lib/i18n-client";

const STYLE: Record<Momentum["trend"], { cls: string; icon: string }> = {
  accelerating: {
    cls: "border-pulse-green/40 bg-pulse-green/10 text-pulse-green",
    icon: "▲",
  },
  cooling: {
    cls: "border-signal-blue/40 bg-signal-blue/10 text-signal-blue-bright",
    icon: "▼",
  },
  steady: {
    cls: "border-border bg-surface-raised text-text-secondary",
    icon: "→",
  },
};

/** Volume momentum chip: trend + % change over the window. Reusable (#11). */
export function MomentumBadge({
  momentum,
  showWord = true,
}: {
  momentum: Momentum | null | undefined;
  showWord?: boolean;
}) {
  const t = useT();
  if (!momentum) return null;
  const s = STYLE[momentum.trend];
  const pct = momentum.change_pct;

  return (
    <span
      className={`data-num inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium ${s.cls}`}
      title={`${momentum.current_volume} vs ${momentum.previous_volume} articles (prev ${momentum.window_days}d)`}
    >
      <span>{s.icon}</span>
      {pct !== null && (
        <span>
          {pct > 0 ? "+" : ""}
          {pct}%
        </span>
      )}
      {showWord && (
        <span className="font-sans font-normal">
          {t(`momentum.${momentum.trend}`)}
        </span>
      )}
    </span>
  );
}
