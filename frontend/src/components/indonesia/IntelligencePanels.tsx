"use client";

import { useRef, useState } from "react";
import {
  getLanguageSentiment,
  getOutlets,
  getToneDistribution,
  type LanguageTone,
  type OutletTone,
  type ToneDistribution,
} from "@/lib/api";
import { RangeControl } from "@/components/ui/RangeControl";
import { useT } from "@/lib/i18n-client";
import { LanguageSentiment } from "./LanguageSentiment";
import { OutletBias } from "./OutletBias";
import { ToneHistogram } from "./ToneHistogram";

type Initial = {
  languages: LanguageTone[];
  outlets: OutletTone[];
  distribution: ToneDistribution;
};

/** Interactive "intelligence layer": tone-by-language (#7), outlet bias (#8)
 *  and tone distribution (#9), all driven by one shared time-range control.
 *  SSR'd at 90d for instant paint, then refetches client-side on range change
 *  so the rest of the page (and the hero orb) never re-render. */
export function IntelligencePanels({
  initial,
  initialRange = 90,
}: {
  initial: Initial;
  initialRange?: number;
}) {
  const t = useT();
  const [range, setRange] = useState(initialRange);
  const [data, setData] = useState<Initial>(initial);
  const [loading, setLoading] = useState(false);
  const reqId = useRef(0);

  const onChange = async (days: number) => {
    if (days === range || loading) return;
    setRange(days);
    setLoading(true);
    const id = ++reqId.current;
    try {
      const [languages, outlets, distribution] = await Promise.all([
        getLanguageSentiment(days),
        getOutlets(days, 12),
        getToneDistribution(days),
      ]);
      // Ignore stale responses if a newer request started.
      if (id === reqId.current) {
        setData({
          languages: languages.results,
          outlets: outlets.results,
          distribution,
        });
      }
    } catch {
      // Keep the last good data on failure.
    } finally {
      if (id === reqId.current) setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-text-secondary">
          <span className="text-signal-blue-bright">◑</span> {t("panel.intel.title")}
        </h2>
        <RangeControl value={range} onChange={onChange} disabled={loading} />
      </div>

      <div
        className={`space-y-4 transition-opacity ${loading ? "pointer-events-none opacity-50" : ""}`}
      >
        <div className="grid gap-4 lg:grid-cols-2">
          <LanguageSentiment data={data.languages} days={range} />
          <OutletBias data={data.outlets} days={range} />
        </div>
        <ToneHistogram data={data.distribution} days={range} />
      </div>
    </div>
  );
}
