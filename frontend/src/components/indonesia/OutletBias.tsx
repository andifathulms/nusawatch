import type { OutletTone } from "@/lib/api";
import { SentimentBar } from "@/components/ui/SentimentBar";
import { ToneScore } from "@/components/ui/ToneScore";
import { CountryFlag } from "@/components/ui/CountryFlag";
import { ExportButton } from "@/components/ui/ExportButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatNumber } from "@/lib/utils";
import { useT } from "@/lib/i18n-client";

// Backend gives full country names; map the common ones to ISO for the flag.
const ISO: Record<string, string> = {
  Indonesia: "ID",
  "United States": "US",
  Australia: "AU",
  Singapore: "SG",
  Malaysia: "MY",
  China: "CN",
  Japan: "JP",
  "United Kingdom": "GB",
  India: "IN",
  Netherlands: "NL",
  France: "FR",
  Germany: "DE",
};

/** #8 — Outlet bias lens: which newsrooms frame Indonesia positively vs.
 *  negatively, ranked by coverage volume. Server component. */
export function OutletBias({
  data,
  days = 90,
}: {
  data: OutletTone[];
  days?: number;
}) {
  const t = useT();
  const rows = data;

  return (
    <div className="nusawatch-card p-5">
      <div className="mb-1 flex items-start justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold">
            <span className="text-signal-blue">◈</span> {t("panel.outlet.title")}
          </h3>
          <p className="mt-0.5 text-xs text-text-muted">
            {t("panel.outlet.subtitle", { days })}
          </p>
        </div>
        <ExportButton rows={rows} filename="nusawatch-outlet-bias" />
      </div>

      {!rows.length ? (
        <EmptyState
          title="No outlet data yet"
          hint="Outlet-level tone appears once article mentions are ingested."
        />
      ) : (
        <ul className="mt-3 space-y-2.5">
          {rows.map((r) => (
            <li key={r.domain} className="flex items-center gap-3">
              <span className="flex min-w-0 flex-1 items-center gap-2">
                {ISO[r.country] && <CountryFlag code={ISO[r.country]} />}
                <span className="truncate text-sm text-text-primary">
                  {r.domain}
                </span>
                <span className="data-num shrink-0 text-[11px] text-text-muted">
                  {formatNumber(r.count)}
                </span>
              </span>
              <SentimentBar value={r.avg_tone ?? 0} className="w-24 shrink-0" />
              <span className="w-12 shrink-0 text-right">
                <ToneScore value={r.avg_tone} />
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
