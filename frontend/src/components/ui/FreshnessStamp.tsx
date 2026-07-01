"use client";

import { useEffect, useState } from "react";
import { relativeTimeParts } from "@/lib/utils";
import { useT } from "@/lib/i18n-client";

/** "Updated 12m ago" stamp for a metric/section. Recomputes every 30s.
 *  Server passes the ISO timestamp; relative formatting happens client-side. */
export function FreshnessStamp({
  iso,
  label,
}: {
  iso: string | null | undefined;
  label?: string;
}) {
  const t = useT();
  const [, tick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => tick((n) => n + 1), 30000);
    return () => clearInterval(id);
  }, []);

  const parts = relativeTimeParts(iso);
  if (!parts) return null;

  const rel =
    parts.unit === "now"
      ? t("freshness.justNow")
      : `${parts.n}${t(`freshness.unit.${parts.unit}`)} ${t("freshness.ago")}`;

  return (
    <span
      className="inline-flex items-center gap-1.5 text-[11px] text-text-muted"
      title={iso ? new Date(iso).toLocaleString() : undefined}
      role="status"
      aria-live="polite"
    >
      <span
        className="h-1.5 w-1.5 rounded-full bg-pulse-green/70"
        aria-hidden="true"
      />
      {label ? `${label} · ${rel}` : `${t("freshness.updated")} ${rel}`}
    </span>
  );
}
