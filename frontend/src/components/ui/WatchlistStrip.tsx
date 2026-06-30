"use client";

import Link from "next/link";
import { useWatchlist, topicSlug } from "@/lib/watchlist";
import { useT } from "@/lib/i18n-client";

/** Homepage strip of pinned topics. Renders nothing until the user pins one,
 *  so it never adds noise for first-time visitors. */
export function WatchlistStrip() {
  const { items, remove } = useWatchlist();
  const t = useT();
  if (!items.length) return null;

  return (
    <section className="nusawatch-card p-4">
      <div className="mb-2 flex items-center gap-2">
        <span className="text-alert-amber">★</span>
        <h3 className="text-sm font-semibold">{t("panel.watchlist.title")}</h3>
        <span className="text-xs text-text-muted">
          · {t("panel.watchlist.subtitle")}
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        {items.map((t) => (
          <span key={t} className="chip group capitalize">
            <Link
              href={`/topic/${topicSlug(t)}`}
              className="transition-colors hover:text-text-primary"
            >
              {t}
            </Link>
            <button
              type="button"
              onClick={() => remove(t)}
              aria-label={`Remove ${t}`}
              className="ml-0.5 text-text-muted transition-colors hover:text-danger-red"
            >
              ✕
            </button>
          </span>
        ))}
      </div>
    </section>
  );
}
