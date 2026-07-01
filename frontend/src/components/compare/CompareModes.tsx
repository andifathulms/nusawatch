"use client";

import { useState } from "react";
import { CountryCompare } from "./CountryCompare";
import { TopicCompare } from "./TopicCompare";
import { useT } from "@/lib/i18n-client";

type Mode = "countries" | "topics";

/** Tab switch between country-vs-country and topic-vs-topic comparison. */
export function CompareModes() {
  const t = useT();
  const [mode, setMode] = useState<Mode>("countries");

  const tabs: { id: Mode; label: string }[] = [
    { id: "countries", label: t("compare.countries") },
    { id: "topics", label: t("compare.topics") },
  ];

  return (
    <div className="space-y-4">
      <div
        role="tablist"
        aria-label={t("page.compare.title")}
        className="inline-flex items-center rounded-lg border border-border bg-surface-raised p-0.5"
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={mode === tab.id}
            onClick={() => setMode(tab.id)}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              mode === tab.id
                ? "bg-signal-blue/15 text-signal-blue-bright"
                : "text-text-muted hover:text-text-secondary"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {mode === "countries" ? <CountryCompare /> : <TopicCompare />}
    </div>
  );
}
