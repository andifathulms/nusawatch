"use client";

import dynamic from "next/dynamic";

/** Loads the Leaflet map client-side only (Leaflet touches `window` at import,
 *  which breaks SSR). Use this everywhere instead of importing WorldVolumeMap. */
export const WorldVolumeMap = dynamic(
  () => import("./WorldVolumeMap").then((m) => m.WorldVolumeMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[360px] items-center justify-center rounded-xl border border-border text-sm text-text-muted">
        Loading map…
      </div>
    ),
  },
);
