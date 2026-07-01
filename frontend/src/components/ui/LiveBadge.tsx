"use client";

import { useEffect, useState } from "react";

/** Pulsing ring + "LIVE" / "15m ago". Matches the GDELT 15-minute cadence. */
export function LiveBadge({ updatedAt }: { updatedAt?: string | Date }) {
  const [label, setLabel] = useState("LIVE");

  useEffect(() => {
    if (!updatedAt) return;
    const tick = () => {
      const ts = new Date(updatedAt).getTime();
      const mins = Math.floor((Date.now() - ts) / 60000);
      setLabel(mins <= 0 ? "LIVE" : `${mins}m ago`);
    };
    tick();
    const id = setInterval(tick, 60000);
    return () => clearInterval(id);
  }, [updatedAt]);

  const live = label === "LIVE";

  return (
    <span
      className="inline-flex items-center gap-2 rounded-full border border-border bg-surface-raised/60 px-2.5 py-1 text-xs font-medium text-text-secondary"
      role="status"
      aria-live="polite"
    >
      <span className="relative flex h-2 w-2" aria-hidden="true">
        {live && (
          <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-pulse-green" />
        )}
        <span
          className={`relative inline-flex h-2 w-2 rounded-full ${
            live ? "bg-pulse-green" : "bg-text-muted"
          }`}
        />
      </span>
      <span className={live ? "text-pulse-green" : ""}>{label}</span>
    </span>
  );
}
