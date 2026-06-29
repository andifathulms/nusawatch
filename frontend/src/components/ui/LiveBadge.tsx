"use client";

import { useEffect, useState } from "react";

/** Pulsing dot + "LIVE" / "15m ago". Matches the GDELT 15-minute cadence. */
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

  return (
    <span className="flex items-center gap-2 text-xs font-medium text-text-secondary">
      <span className="h-2 w-2 animate-pulse-dot rounded-full bg-pulse-green" />
      {label}
    </span>
  );
}
