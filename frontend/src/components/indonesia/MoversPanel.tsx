import Link from "next/link";
import type { Momentum } from "@/lib/api";
import { MomentumBadge } from "@/components/ui/MomentumBadge";
import { ToneScore } from "@/components/ui/ToneScore";
import { EmptyState } from "@/components/ui/EmptyState";
import { topicSlug } from "@/lib/utils";
import { getT } from "@/lib/i18n-server";

function MoverRow({ m }: { m: Momentum }) {
  return (
    <li className="flex items-center justify-between gap-2 rounded-lg border border-border bg-surface-raised px-3 py-2">
      <Link
        href={`/topic/${topicSlug(m.topic)}`}
        className="truncate text-sm capitalize text-text-primary transition-colors hover:text-signal-blue-bright"
      >
        {m.topic}
      </Link>
      <span className="flex shrink-0 items-center gap-2">
        <ToneScore value={m.avg_tone ?? null} />
        <MomentumBadge momentum={m} showWord={false} />
      </span>
    </li>
  );
}

/** Topics gaining or losing coverage velocity this week (#11). */
export function MoversPanel({
  accelerating,
  cooling,
}: {
  accelerating: Momentum[];
  cooling: Momentum[];
}) {
  const t = getT();
  const hasAny = accelerating.length || cooling.length;

  return (
    <div className="nusawatch-card p-5">
      <div className="mb-1">
        <h3 className="flex items-center gap-2 text-sm font-semibold">
          <span className="text-pulse-green">⟳</span> {t("panel.movers.title")}
        </h3>
        <p className="mt-0.5 text-xs text-text-muted">
          {t("panel.movers.subtitle")}
        </p>
      </div>

      {!hasAny ? (
        <EmptyState
          title={t("panel.movers.none")}
          hint=""
        />
      ) : (
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <div>
            <div className="eyebrow mb-2 text-pulse-green">
              ▲ {t("panel.movers.accelerating")}
            </div>
            {accelerating.length ? (
              <ul className="space-y-2">
                {accelerating.slice(0, 5).map((m) => (
                  <MoverRow key={m.topic} m={m} />
                ))}
              </ul>
            ) : (
              <p className="text-xs text-text-muted">{t("panel.movers.none")}</p>
            )}
          </div>
          <div>
            <div className="eyebrow mb-2 text-signal-blue-bright">
              ▼ {t("panel.movers.cooling")}
            </div>
            {cooling.length ? (
              <ul className="space-y-2">
                {cooling.slice(0, 5).map((m) => (
                  <MoverRow key={m.topic} m={m} />
                ))}
              </ul>
            ) : (
              <p className="text-xs text-text-muted">{t("panel.movers.none")}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
