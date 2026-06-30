import type { TopicReport } from "@/lib/api";
import { WorldVolumeMap } from "@/components/charts/MapLoader";
import { TimeseriesChart } from "@/components/charts/TimeseriesChart";
import { BarList } from "@/components/charts/BarList";
import { StatCard } from "@/components/ui/StatCard";
import { WatchButton } from "@/components/ui/WatchButton";
import { MomentumBadge } from "@/components/ui/MomentumBadge";
import { SurgeBadge } from "@/components/ui/SurgeBadge";
import { DriverArticleList } from "@/components/ui/DriverArticleList";
import { formatNumber } from "@/lib/utils";
import { parseSeenDate } from "@/lib/gdelt";

/** Full topic intelligence view: map + timeline + breakdowns + articles. */
export function TopicDetail({ report }: { report: TopicReport }) {
  const mapPoints = report.source_countries.map((c) => ({
    country: c.country,
    volume: c.count,
  }));

  return (
    <div className="space-y-6">
      <header className="flex items-start justify-between gap-3">
        <div>
          <div className="eyebrow text-signal-blue-bright">Topic report</div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-bold capitalize tracking-tight text-gradient">
              {report.query}
            </h1>
            {report.momentum && <MomentumBadge momentum={report.momentum} />}
            {report.surge && <SurgeBadge ratio={report.surge.surge_ratio} />}
          </div>
          <p className="mt-1 text-sm text-text-secondary">
            How this topic is spreading across the world&apos;s media.
          </p>
        </div>
        <div className="flex items-center gap-1.5 rounded-lg border border-border bg-surface-raised px-2 py-1.5 text-xs text-text-secondary">
          <WatchButton topic={report.query} />
          <span className="hidden sm:inline">Watch</span>
        </div>
      </header>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Articles" value={formatNumber(report.article_count)} />
        <StatCard label="Source countries" value={report.source_countries.length} />
        <StatCard label="Languages" value={report.languages.length} />
        <StatCard label="Top domains" value={report.top_domains.length} />
      </div>

      {report.drivers.length > 0 && (
        <div className="nusawatch-card p-5">
          <h3 className="mb-1 flex items-center gap-2 text-sm font-semibold">
            <span className="text-surge-purple">◆</span> What&apos;s driving this
            coverage
          </h3>
          <p className="mb-3 text-xs text-text-muted">
            {report.surge
              ? "This topic is surging — representative articles behind it"
              : "Representative recent articles"}
          </p>
          <DriverArticleList articles={report.drivers} />
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="nusawatch-card p-5">
          <h3 className="mb-3 text-sm font-semibold">World coverage map</h3>
          {mapPoints.length ? (
            <WorldVolumeMap points={mapPoints} />
          ) : (
            <div className="flex h-[360px] items-center justify-center text-sm text-text-muted">
              No geographic data.
            </div>
          )}
        </div>

        <div className="nusawatch-card p-5">
          <h3 className="mb-1 text-sm font-semibold">Volume timeline</h3>
          <p className="mb-3 text-xs text-text-muted">
            Daily coverage volume (local snapshots)
          </p>
          {report.local_history.length ? (
            <TimeseriesChart data={report.local_history} metric="article_count" />
          ) : (
            <div className="flex h-[260px] items-center justify-center text-sm text-text-muted">
              No local timeline — this term isn&apos;t a tracked topic yet.
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="nusawatch-card p-5">
          <h3 className="mb-3 text-sm font-semibold">Languages</h3>
          <BarList
            items={report.languages
              .slice(0, 8)
              .map((l) => ({ label: l.language || "Unknown", value: l.count }))}
          />
        </div>
        <div className="nusawatch-card p-5">
          <h3 className="mb-3 text-sm font-semibold">Top domains</h3>
          <BarList
            items={report.top_domains.map((d) => ({
              label: d.domain,
              value: d.count,
              color: "var(--pulse-green)",
            }))}
          />
        </div>
      </div>

      <div className="nusawatch-card p-5">
        <h3 className="mb-3 text-sm font-semibold">Recent articles</h3>
        {report.articles.length ? (
          <ul className="divide-y divide-border">
            {report.articles.map((a) => {
              const seen = parseSeenDate(a.seendate);
              return (
                <li key={a.url} className="py-3">
                  <a
                    href={a.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-text-primary hover:text-signal-blue"
                  >
                    {a.title || a.url}
                  </a>
                  <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-text-muted">
                    <span>{a.domain}</span>
                    <span>{a.language}</span>
                    {a.sourcecountry && <span>{a.sourcecountry}</span>}
                    {seen && <span>{seen.toLocaleDateString("en-US")}</span>}
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-sm text-text-muted">No articles found for this query.</p>
        )}
      </div>
    </div>
  );
}
