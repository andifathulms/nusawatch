"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";

type Item = {
  label: string;
  hint: string;
  href: string;
  group: "Pages" | "Topics";
};

const PAGES: Item[] = [
  { label: "Indonesia Lens", hint: "Home · global sentiment", href: "/", group: "Pages" },
  { label: "IKN Watch", hint: "New capital coverage", href: "/ikn", group: "Pages" },
  { label: "PulseBoard", hint: "Real-time surges", href: "/pulse", group: "Pages" },
  { label: "NarrativeMap", hint: "Search any topic", href: "/topic", group: "Pages" },
  { label: "Compare", hint: "Country vs country", href: "/compare", group: "Pages" },
  { label: "About", hint: "What & why", href: "/about", group: "Pages" },
];

const TOPICS = [
  "palm oil", "rupiah", "Prabowo", "ASEAN summit", "Papua",
  "Bali tourism", "nickel", "deforestation", "Jakarta", "Jokowi",
];

const TOPIC_ITEMS: Item[] = TOPICS.map((t) => ({
  label: t,
  hint: "Open topic report",
  href: `/topic/${encodeURIComponent(t.toLowerCase().replace(/\s+/g, "-"))}`,
  group: "Topics",
}));

/** Global ⌘K / Ctrl+K command palette: jump to any page or topic, or search. */
export function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Global hotkey + Escape + a custom event so a button can open it too.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("nusawatch:open-palette", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("nusawatch:open-palette", onOpen);
    };
  }, []);

  // Focus the input on open; restore focus to the trigger on close.
  const restoreRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (open) {
      restoreRef.current = document.activeElement as HTMLElement;
      setQuery("");
      setActive(0);
      setTimeout(() => inputRef.current?.focus(), 0);
    } else {
      restoreRef.current?.focus?.();
    }
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const all = [...PAGES, ...TOPIC_ITEMS];
    const base = q
      ? all.filter(
          (i) =>
            i.label.toLowerCase().includes(q) || i.hint.toLowerCase().includes(q),
        )
      : all;
    // Free-text topic search as a synthetic first result.
    if (q && !base.some((i) => i.label.toLowerCase() === q)) {
      return [
        {
          label: `Search "${query.trim()}"`,
          hint: "Open as topic report",
          href: `/topic/${encodeURIComponent(q.replace(/\s+/g, "-"))}`,
          group: "Topics" as const,
        },
        ...base,
      ];
    }
    return base;
  }, [query]);

  const go = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter" && results[active]) {
      go(results[active].href);
    } else if (e.key === "Tab") {
      // Trap focus: options are reached via arrow keys, so keep it on the input.
      e.preventDefault();
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center bg-void-deep/70 p-4 pt-[12vh] backdrop-blur-sm"
      onClick={() => setOpen(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="w-full max-w-xl overflow-hidden rounded-lg border border-border-strong bg-surface shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 border-b border-border px-4">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-text-muted" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="M21 21l-4-4" strokeLinecap="round" />
          </svg>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            placeholder="Jump to a page or search a topic…"
            className="w-full bg-transparent py-3.5 text-sm text-text-primary outline-none placeholder:text-text-muted"
            role="combobox"
            aria-expanded="true"
            aria-controls="command-palette-list"
            aria-activedescendant={
              results[active] ? `cmd-opt-${active}` : undefined
            }
            aria-label="Search pages and topics"
            autoComplete="off"
          />
          <kbd className="hidden rounded border border-border px-1.5 py-0.5 text-[10px] text-text-muted sm:block">
            ESC
          </kbd>
        </div>

        <ul
          id="command-palette-list"
          role="listbox"
          aria-label="Results"
          className="max-h-[50vh] overflow-y-auto py-2"
        >
          {results.length === 0 && (
            <li className="px-4 py-6 text-center text-sm text-text-muted">
              No matches.
            </li>
          )}
          {results.map((item, i) => (
            <li
              key={`${item.href}-${i}`}
              id={`cmd-opt-${i}`}
              role="option"
              aria-selected={i === active}
            >
              <button
                type="button"
                tabIndex={-1}
                onMouseEnter={() => setActive(i)}
                onClick={() => go(item.href)}
                className={`flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors ${
                  i === active ? "bg-surface-overlay" : ""
                }`}
              >
                <span className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className={`text-[10px] uppercase tracking-wider ${
                      item.group === "Topics" ? "text-surge-purple" : "text-signal-blue"
                    }`}
                  >
                    {item.group === "Topics" ? "◆" : "▸"}
                  </span>
                  <span className="text-sm text-text-primary">{item.label}</span>
                </span>
                <span className="text-xs text-text-muted">{item.hint}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
