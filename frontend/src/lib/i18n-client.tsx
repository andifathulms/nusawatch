"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  type Locale,
  type TFunction,
  translate,
} from "./i18n";

type Ctx = {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: TFunction;
};

const LocaleContext = createContext<Ctx | null>(null);

/** Wraps the app; seeded with the server-resolved locale so first paint matches. */
export function LocaleProvider({
  initial,
  children,
}: {
  initial: Locale;
  children: React.ReactNode;
}) {
  const [locale, setLocaleState] = useState<Locale>(initial);

  const setLocale = useCallback((l: Locale) => {
    // Persist for server components (1 year) and re-render the tree.
    document.cookie = `${LOCALE_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`;
    setLocaleState(l);
    // Refresh server components so their text re-resolves too.
    window.location.reload();
  }, []);

  const t = useCallback<TFunction>(
    (key, vars) => translate(locale, key, vars),
    [locale],
  );

  const value = useMemo(
    () => ({ locale, setLocale, t }),
    [locale, setLocale, t],
  );

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}

function useCtx(): Ctx {
  const ctx = useContext(LocaleContext);
  // Fallback so components used outside a provider still render (default locale).
  if (!ctx) {
    return {
      locale: DEFAULT_LOCALE,
      setLocale: () => {},
      t: (key, vars) => translate(DEFAULT_LOCALE, key, vars),
    };
  }
  return ctx;
}

export function useT(): TFunction {
  return useCtx().t;
}

export function useLocale() {
  const { locale, setLocale } = useCtx();
  return { locale, setLocale };
}
