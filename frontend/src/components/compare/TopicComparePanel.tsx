import type { TopicCompareSummary } from "@/lib/api";
import { ToneScore } from "@/components/ui/ToneScore";
import { MomentumBadge } from "@/components/ui/MomentumBadge";
import { CountryFlag } from "@/components/ui/CountryFlag";
import { TimeseriesChart } from "@/components/charts/TimeseriesChart";
import { formatNumber } from "@/lib/utils";

/** Single topic panel — used twice, side by side. */
export function TopicComparePanel({ data }: { data: TopicCompareSummary }) {
  return (
    <div className="nusawatch-card p-6">
      <div className="flex items-center justify-between gap-2">
        <span className="text-lg font-semibold capitalize text-text-primary">
          {data.topic}
        </span>
        {data.momentum && <MomentumBadge momentum={data.momentum} />}
      </div>

      <dl className="mt-5 space-y-4">
        <div>
          <dt className="eyebrow">Sentiment</dt>
          <dd className="data-num mt-1 text-3xl">
            <ToneScore value={data.avg_tone} showBar />
          </dd>
        </div>
        <div>
          <dt className="eyebrow">Articles · window</dt>
          <dd className="data-num mt-1 text-2xl">
            {formatNumber(data.article_count)}
          </dd>
        </div>
      </dl>

      {data.history.length > 1 && (
        <div className="mt-4">
          <TimeseriesChart
            data={data.history}
            metric="article_count"
            height={120}
            zoomable={false}
            label={`${data.topic} volume`}
          />
        </div>
      )}

      {data.source_countries.length > 0 && (
        <div className="mt-4">
          <div className="eyebrow mb-2">Top sources</div>
          <div className="flex flex-wrap gap-1.5">
            {data.source_countries.map((c) => (
              <span key={c.country} className="chip text-xs">
                <CountryFlag code={c.country} /> {formatNumber(c.count)}
              </span>
            ))}
          </div>
        </div>
      )}

      {!data.reliable && (
        <p className="mt-4 text-xs text-alert-amber">
          ⚠ Low sample — treat as directional only.
        </p>
      )}
    </div>
  );
}
