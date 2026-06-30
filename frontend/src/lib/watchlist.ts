"use client";

import { useCallback, useEffect, useState } from "react";

// Re-exported for callers that already import it from here; canonical source is
// lib/utils so server components can use it without crossing the client boundary.
export { topicSlug } from "./utils";

/** Client-only watchlist persisted in localStorage (no auth, no DB).
 *  Stores a de-duplicated, lowercased list of topic strings. */
const KEY = "nusawatch:watchlist";
const EVENT = "nusawatch:watchlist-change";

function read(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

function write(items: string[]) {
  window.localStorage.setItem(KEY, JSON.stringify(items));
  // Notify other hook instances in the same tab.
  window.dispatchEvent(new Event(EVENT));
}

export function useWatchlist() {
  const [items, setItems] = useState<string[]>([]);

  useEffect(() => {
    const sync = () => setItems(read());
    sync();
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const has = useCallback(
    (topic: string) => items.includes(topic.toLowerCase().trim()),
    [items],
  );

  const toggle = useCallback((topic: string) => {
    const t = topic.toLowerCase().trim();
    if (!t) return;
    const current = read();
    const next = current.includes(t)
      ? current.filter((x) => x !== t)
      : [...current, t];
    write(next);
  }, []);

  const remove = useCallback((topic: string) => {
    write(read().filter((x) => x !== topic.toLowerCase().trim()));
  }, []);

  return { items, has, toggle, remove };
}
