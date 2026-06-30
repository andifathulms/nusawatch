"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const SUGGESTIONS = ["palm oil", "Prabowo", "ASEAN summit", "rupiah", "Bali", "Papua"];

/** Search input + quick suggestions. Routes to /topic/[slug]. */
export function TopicSearch({ initial = "" }: { initial?: string }) {
  const router = useRouter();
  const [value, setValue] = useState(initial);

  const go = (q: string) => {
    const slug = q.trim().toLowerCase().replace(/\s+/g, "-");
    if (slug) router.push(`/topic/${encodeURIComponent(slug)}`);
  };

  return (
    <div className="nusawatch-card p-5">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          go(value);
        }}
        className="flex gap-2"
      >
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Search any topic — e.g. palm oil, Prabowo, Gaza…"
          className="flex-1 rounded-lg border border-border bg-surface-raised px-4 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-signal-blue focus:outline-none"
        />
        <button
          type="submit"
          className="rounded-lg bg-signal-blue px-4 py-2 text-sm font-medium text-void hover:opacity-90"
        >
          Search
        </button>
      </form>
      <div className="mt-3 flex flex-wrap gap-2">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            onClick={() => go(s)}
            className="rounded-full border border-border px-3 py-1 text-xs text-text-secondary hover:border-signal-blue hover:text-text-primary"
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
