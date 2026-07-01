import { BarList } from "@/components/charts/BarList";
import { getT } from "@/lib/i18n-server";
import type { LanguageCount } from "@/lib/api";

/** Language breakdown bar chart — which languages carry Indonesia coverage. */
export function LanguageBreakdown({ languages }: { languages: LanguageCount[] }) {
  const t = getT();
  const items = languages
    .slice(0, 6)
    .map((l) => ({ label: l.language || "Unknown", value: l.count }));

  return (
    <div className="nusawatch-card p-5">
      <h3 className="mb-1 text-sm font-semibold">{t("section.languages.title")}</h3>
      <p className="mb-3 text-xs text-text-muted">
        {t("section.languages.subtitle")}
      </p>
      {items.length ? (
        <BarList items={items} />
      ) : (
        <div className="py-8 text-center text-sm text-text-muted">
          No language data yet — the hourly DOC article sweep populates this.
        </div>
      )}
    </div>
  );
}
