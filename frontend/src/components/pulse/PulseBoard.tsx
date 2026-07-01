"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getPulseSurges, type Surge } from "@/lib/api";
import { SurgeFeed } from "./SurgeFeed";
import { LiveBadge } from "@/components/ui/LiveBadge";

/** Live surge feed with Indonesia filter + 15-minute auto-refresh
 *  (matching the GDELT update cycle, per the key decision). */
export function PulseBoard({
  initialSurges,
  initialMostRecent = null,
}: {
  initialSurges: Surge[];
  initialMostRecent?: Surge | null;
}) {
  const router = useRouter();
  const [surges, setSurges] = useState<Surge[]>(initialSurges);
  const [mostRecent, setMostRecent] = useState<Surge | null>(initialMostRecent);
  const [onlyId, setOnlyId] = useState(false);
  const [updatedAt, setUpdatedAt] = useState<string>(() =>
    new Date().toISOString(),
  );

  const refresh = useCallback(async (indonesia: boolean) => {
    try {
      const data = await getPulseSurges(indonesia);
      setSurges(data.results);
      setMostRecent(data.most_recent);
      setUpdatedAt(new Date().toISOString());
    } catch {
      /* keep last good data */
    }
  }, []);

  // 15-minute auto-refresh: revalidate server components + refetch the feed.
  useEffect(() => {
    const interval = setInterval(
      () => {
        router.refresh();
        refresh(onlyId);
      },
      15 * 60 * 1000,
    );
    return () => clearInterval(interval);
  }, [router, refresh, onlyId]);

  const toggle = () => {
    const next = !onlyId;
    setOnlyId(next);
    refresh(next);
  };

  return (
    <div className="nusawatch-card p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold">Surging now</h3>
        <div className="flex items-center gap-3">
          <button
            onClick={toggle}
            className={`rounded-full border px-3 py-1 text-xs transition-colors ${
              onlyId
                ? "border-signal-blue bg-signal-blue/10 text-signal-blue"
                : "border-border text-text-secondary hover:text-text-primary"
            }`}
          >
            🇮🇩 Indonesia only
          </button>
          <LiveBadge updatedAt={updatedAt} />
        </div>
      </div>
      <SurgeFeed surges={surges} mostRecent={mostRecent} />
    </div>
  );
}
