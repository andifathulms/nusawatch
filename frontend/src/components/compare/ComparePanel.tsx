import type { CountrySummary } from "@/lib/api";
import { ToneScore } from "@/components/ui/ToneScore";
import { CountryFlag } from "@/components/ui/CountryFlag";
import { formatNumber } from "@/lib/utils";

/** Single country panel — used twice, side by side. */
export function ComparePanel({ data }: { data: CountrySummary }) {
  return (
    <div className="nusawatch-card p-6">
      <div className="flex items-center gap-2">
        <span className="text-2xl">
          <CountryFlag code={data.country} />
        </span>
        <span className="data-num text-xl font-medium">{data.country}</span>
      </div>

      <dl className="mt-5 space-y-4">
        <div>
          <dt className="text-xs uppercase tracking-wide text-text-secondary">
            Sentiment
          </dt>
          <dd className="data-num mt-1 text-3xl">
            <ToneScore value={data.avg_tone} showBar />
          </dd>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <dt className="text-xs uppercase tracking-wide text-text-secondary">
              Articles
            </dt>
            <dd className="data-num mt-1 text-2xl">
              {formatNumber(data.article_count)}
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-text-secondary">
              Events
            </dt>
            <dd className="data-num mt-1 text-2xl">
              {formatNumber(data.event_count)}
            </dd>
          </div>
        </div>
      </dl>

      {!data.reliable && (
        <p className="mt-4 text-xs text-alert-amber">
          ⚠ Low sample — fewer than 10 events. Treat as directional only.
        </p>
      )}
    </div>
  );
}
