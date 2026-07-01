import { getT } from "@/lib/i18n-server";

/** Required on every page per the GDELT data-quality rules. */
export function Disclaimer() {
  const t = getT();
  return (
    <footer className="mx-auto max-w-7xl px-4 py-8">
      <p className="border-t border-border pt-4 text-xs text-text-muted">
        {t("disclaimer.text")}
      </p>
    </footer>
  );
}
