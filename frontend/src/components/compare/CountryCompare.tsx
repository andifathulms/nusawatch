"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const COUNTRIES = [
  { code: "ID", name: "Indonesia" },
  { code: "MY", name: "Malaysia" },
  { code: "VN", name: "Vietnam" },
  { code: "TH", name: "Thailand" },
  { code: "PH", name: "Philippines" },
  { code: "SG", name: "Singapore" },
];

const PRESETS = [
  ["ID", "MY"],
  ["ID", "VN"],
  ["ID", "TH"],
  ["ID", "PH"],
];

/** Country A vs Country B selector. Routes to /compare/[a]-vs-[b]. */
export function CountryCompare({ a = "ID", b = "MY" }: { a?: string; b?: string }) {
  const router = useRouter();
  const [left, setLeft] = useState(a);
  const [right, setRight] = useState(b);

  const go = (x: string, y: string) =>
    router.push(`/compare/${x.toLowerCase()}-vs-${y.toLowerCase()}`);

  return (
    <div className="nusawatch-card p-5">
      <div className="flex flex-wrap items-end gap-3">
        <Selector label="Country A" value={left} onChange={setLeft} />
        <span className="pb-2 text-text-muted">vs</span>
        <Selector label="Country B" value={right} onChange={setRight} />
        <button
          onClick={() => go(left, right)}
          className="rounded-lg bg-signal-blue px-4 py-2 text-sm font-medium text-void hover:opacity-90"
        >
          Compare
        </button>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {PRESETS.map(([x, y]) => (
          <button
            key={`${x}-${y}`}
            onClick={() => go(x, y)}
            className="rounded-full border border-border px-3 py-1 text-xs text-text-secondary hover:border-signal-blue hover:text-text-primary"
          >
            {x} vs {y}
          </button>
        ))}
      </div>
    </div>
  );
}

function Selector({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="text-xs text-text-secondary">
      {label}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 block rounded-lg border border-border bg-surface-raised px-3 py-2 text-sm text-text-primary focus:border-signal-blue focus:outline-none"
      >
        {COUNTRIES.map((c) => (
          <option key={c.code} value={c.code}>
            {c.name} ({c.code})
          </option>
        ))}
      </select>
    </label>
  );
}
