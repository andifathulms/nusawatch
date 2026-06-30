"use client";

import { useWatchlist } from "@/lib/watchlist";

/** Star toggle to pin/unpin a topic to the local watchlist. */
export function WatchButton({
  topic,
  size = "md",
}: {
  topic: string;
  size?: "sm" | "md";
}) {
  const { has, toggle } = useWatchlist();
  const active = has(topic);
  const px = size === "sm" ? 14 : 16;

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(topic);
      }}
      aria-pressed={active}
      aria-label={active ? `Unpin ${topic}` : `Pin ${topic} to watchlist`}
      title={active ? "Remove from watchlist" : "Add to watchlist"}
      className={`inline-flex items-center justify-center rounded-md p-1 transition-colors ${
        active
          ? "text-alert-amber"
          : "text-text-muted hover:text-text-secondary"
      }`}
    >
      <svg
        width={px}
        height={px}
        viewBox="0 0 24 24"
        fill={active ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    </button>
  );
}
