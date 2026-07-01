import type { ToneDistribution } from "@/lib/api";
import { ToneScore } from "@/components/ui/ToneScore";
import { ExportButton } from "@/components/ui/ExportButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatNumber } from "@/lib/utils";
import { useT } from "@/lib/i18n-client";

// Inline hex (not a dynamic Tailwind class) so the JIT can't strip the colour.
const toneHex = (v: number) =>
  v >= 3 ? "#22c55e" : v >= 0 ? "#f59e0b" : v >= -3 ? "#fb923c" : "#ef4444";

/** #9 — Tone distribution histogram. Shows whether coverage is polarized or
 *  consensus, which an average alone hides. Server/client-safe (presentational). */
export function ToneHistogram({
  data,
  days = 90,
}: {
  data: ToneDistribution;
  days?: number;
}) {
  const t = useT();
  const max = Math.max(1, ...data.buckets.map((b) => b.count));
  const polarized =
    (data.share_positive ?? 0) >= 0.25 && (data.share_negative ?? 0) >= 0.25;

  return (
    <div className="nusawatch-card p-5">
      <div className="mb-1 flex items-start justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold">
            <span className="text-alert-amber">▮</span> {t("panel.histogram.title")}
          </h3>
          <p className="mt-0.5 text-xs text-text-muted">
            {t("panel.histogram.subtitle", { days })}
          </p>
        </div>
        <ExportButton rows={data.buckets} filename="nusawatch-tone-distribution" />
      </div>

      {!data.total ? (
        <EmptyState
          title="No tone data yet"
          hint="The distribution appears once article mentions are ingested."
        />
      ) : (
        <>
          <div
            className="mt-4 flex h-32 items-end gap-1.5"
            role="img"
            aria-label={`Tone distribution across ${formatNumber(
              data.total,
            )} articles: ${Math.round(
              (data.share_negative ?? 0) * 100,
            )}% negative, ${Math.round(
              (data.share_positive ?? 0) * 100,
            )}% positive, mean ${data.mean ?? "—"}.`}
          >
            {data.buckets.map((b) => {
              const mid = (b.bin_start + b.bin_end) / 2;
              const pct = (b.count / max) * 100;
              return (
                <div
                  key={b.bin_start}
                  className="group relative flex h-full flex-1 flex-col items-center justify-end"
                  title={`${b.bin_start} to ${b.bin_end}: ${b.count} articles`}
                >
                  <span className="mb-1 text-[10px] text-text-muted opacity-0 transition-opacity group-hover:opacity-100">
                    {b.count}
                  </span>
                  <div
                    className="w-full rounded-t transition-all"
                    style={{
                      height: `${Math.max(pct, b.count ? 4 : 0)}%`,
                      backgroundColor: toneHex(mid),
                      boxShadow: b.count
                        ? `0 0 10px -2px ${toneHex(mid)}`
                        : "none",
                    }}
                  />
                </div>
              );
            })}
          </div>
          <div className="mt-1.5 flex justify-between text-[10px] text-text-muted">
            <span>−10</span>
            <span>negative ← neutral → positive</span>
            <span>+10</span>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border pt-3 text-xs">
            <span className="text-text-muted">
              Mean <ToneScore value={data.mean} />
            </span>
            <span className="text-danger-red">
              {Math.round((data.share_negative ?? 0) * 100)}% negative
            </span>
            <span className="text-pulse-green">
              {Math.round((data.share_positive ?? 0) * 100)}% positive
            </span>
            <span className="text-text-muted">
              · {formatNumber(data.total)} articles
            </span>
            {polarized && (
              <span className="rounded-full border border-surge-purple/40 bg-surge-purple/10 px-2 py-0.5 text-[11px] text-surge-purple">
                polarized
              </span>
            )}
          </div>
        </>
      )}
    </div>
  );
}
