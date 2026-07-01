"use client";

import { useEffect, useState } from "react";
import { getTopicCompare, type TopicCompareSummary } from "@/lib/api";
import { TopicComparePanel } from "./TopicComparePanel";

const TOPICS = [
  "indonesia",
  "jakarta",
  "bali",
  "papua",
  "prabowo",
  "jokowi",
  "nusantara",
  "ikn",
  "palm oil",
  "rupiah",
  "asean",
];

const PRESETS: [string, string][] = [
  ["palm oil", "rupiah"],
  ["prabowo", "jokowi"],
  ["bali", "papua"],
  ["ikn", "jakarta"],
];

/** Topic A vs Topic B — inline comparison of two narratives. */
export function TopicCompare() {
  const [left, setLeft] = useState("palm oil");
  const [right, setRight] = useState("rupiah");
  const [pair, setPair] = useState<[string, string]>(["palm oil", "rupiah"]);
  const [data, setData] = useState<{
    a: TopicCompareSummary;
    b: TopicCompareSummary;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(false);
    getTopicCompare(pair[0], pair[1], 30)
      .then((res) => {
        if (!cancelled) setData({ a: res.a, b: res.b });
      })
      .catch(() => {
        if (!cancelled) setError(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [pair]);

  return (
    <div className="space-y-4">
      <div className="nusawatch-card p-5">
        <div className="flex flex-wrap items-end gap-3">
          <Selector label="Topic A" value={left} onChange={setLeft} exclude={right} />
          <span className="pb-2 text-text-muted">vs</span>
          <Selector label="Topic B" value={right} onChange={setRight} exclude={left} />
          <button
            onClick={() => setPair([left, right])}
            className="rounded-lg bg-signal-blue px-4 py-2 text-sm font-medium text-void transition-opacity hover:opacity-90"
          >
            Compare
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {PRESETS.map(([x, y]) => (
            <button
              key={`${x}-${y}`}
              onClick={() => {
                setLeft(x);
                setRight(y);
                setPair([x, y]);
              }}
              className="chip capitalize hover:border-signal-blue hover:text-text-primary"
            >
              {x} vs {y}
            </button>
          ))}
        </div>
      </div>

      {error ? (
        <div className="nusawatch-card p-6 text-sm text-text-muted">
          Could not load comparison. Is the backend running?
        </div>
      ) : (
        <div
          className={`grid gap-4 transition-opacity md:grid-cols-2 ${
            loading ? "opacity-50" : ""
          }`}
        >
          {data ? (
            <>
              <TopicComparePanel data={data.a} />
              <TopicComparePanel data={data.b} />
            </>
          ) : (
            <>
              <div className="skeleton h-72" />
              <div className="skeleton h-72" />
            </>
          )}
        </div>
      )}
    </div>
  );
}

function Selector({
  label,
  value,
  onChange,
  exclude,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  exclude: string;
}) {
  return (
    <label className="text-xs text-text-secondary">
      {label}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 block rounded-lg border border-border bg-surface-raised px-3 py-2 text-sm capitalize text-text-primary focus:border-signal-blue focus:outline-none"
      >
        {TOPICS.filter((topic) => topic !== exclude).map((topic) => (
          <option key={topic} value={topic} className="capitalize">
            {topic}
          </option>
        ))}
      </select>
    </label>
  );
}
