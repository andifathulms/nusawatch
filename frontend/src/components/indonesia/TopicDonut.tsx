import { DonutChart } from "@/components/charts/DonutChart";
import type { TopicCount } from "@/lib/api";

/** Theme breakdown donut for Indonesia coverage. */
export function TopicDonut({ topics }: { topics: TopicCount[] }) {
  const data = topics
    .slice(0, 6)
    .map((t) => ({ name: t.topic, value: t.count }));

  return (
    <div className="nusawatch-card p-5">
      <h3 className="mb-1 text-sm font-semibold">Topic breakdown</h3>
      <p className="mb-3 text-xs text-text-muted">Top themes, last 30 days</p>
      {data.length ? (
        <>
          <DonutChart data={data} />
          <ul className="mt-3 grid grid-cols-2 gap-1 text-xs text-text-secondary">
            {data.map((d) => (
              <li key={d.name} className="flex justify-between">
                <span className="capitalize">{d.name}</span>
                <span className="data-num">{d.value}</span>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <div className="flex h-[240px] items-center justify-center text-sm text-text-muted">
          No topic data yet.
        </div>
      )}
    </div>
  );
}
