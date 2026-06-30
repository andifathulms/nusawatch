"use client";

import { LOCALES, LOCALE_LABEL } from "@/lib/i18n";
import { useLocale } from "@/lib/i18n-client";

/** EN / ID language switch. Persists to a cookie and reloads so server
 *  components re-resolve their text too. */
export function LanguageToggle() {
  const { locale, setLocale } = useLocale();
  return (
    <div
      role="group"
      aria-label="Language"
      className="inline-flex items-center rounded-lg border border-border bg-surface-raised p-0.5"
    >
      {LOCALES.map((l) => (
        <button
          key={l}
          type="button"
          aria-pressed={l === locale}
          onClick={() => l !== locale && setLocale(l)}
          className={`rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
            l === locale
              ? "bg-signal-blue/15 text-signal-blue-bright"
              : "text-text-muted hover:text-text-secondary"
          }`}
        >
          {LOCALE_LABEL[l]}
        </button>
      ))}
    </div>
  );
}
