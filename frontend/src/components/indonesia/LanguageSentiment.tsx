import type { LanguageTone } from "@/lib/api";
import { SentimentBar } from "@/components/ui/SentimentBar";
import { ToneScore } from "@/components/ui/ToneScore";
import { ExportButton } from "@/components/ui/ExportButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatNumber } from "@/lib/utils";
import { useT } from "@/lib/i18n-client";

/** #7 — How coverage reads across languages. Does Indonesian-language media
 *  frame a story differently from English or Chinese? Server component. */
export function LanguageSentiment({
  data,
  days = 90,
}: {
  data: LanguageTone[];
  days?: number;
}) {
  const t = useT();
  const rows = [...data].sort((a, b) => b.count - a.count);

  return (
    <div className="nusawatch-card p-5">
      <div className="mb-1 flex items-start justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold">
            <span className="text-cyan">◇</span> {t("panel.language.title")}
          </h3>
          <p className="mt-0.5 text-xs text-text-muted">
            {t("panel.language.subtitle", { days })}
          </p>
        </div>
        <ExportButton rows={rows} filename="nusawatch-tone-by-language" />
      </div>

      {!rows.length ? (
        <EmptyState
          title="No language data yet"
          hint="Language-level tone appears once the DOC article sweep has run."
        />
      ) : (
        <ul className="mt-3 space-y-3">
          {rows.map((r) => (
            <li key={r.language} className="space-y-1">
              <div className="flex items-center justify-between text-sm">
                <span className="text-text-primary">{r.language}</span>
                <span className="flex items-center gap-2">
                  <span className="data-num text-xs text-text-muted">
                    {formatNumber(r.count)}
                  </span>
                  <ToneScore value={r.avg_tone} />
                </span>
              </div>
              <SentimentBar value={r.avg_tone ?? 0} className="w-full" />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
