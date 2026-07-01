import { getT } from "@/lib/i18n-server";

export const metadata = {
  title: "About — NusaWatch",
  description: "What NusaWatch is, what GDELT is, and how to read the signals.",
};

export default function AboutPage() {
  const t = getT();
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <h1 className="text-2xl">{t("about.title")}</h1>
        <p className="mt-1 text-sm text-text-secondary">{t("about.intro")}</p>
      </header>

      <section className="nusawatch-card space-y-3 p-6 text-sm leading-relaxed text-text-secondary">
        <h2 className="text-base font-semibold text-text-primary">
          {t("about.whatTitle")}
        </h2>
        <p>{t("about.whatBody")}</p>
      </section>

      <section className="nusawatch-card space-y-3 p-6 text-sm leading-relaxed text-text-secondary">
        <h2 className="text-base font-semibold text-text-primary">
          {t("about.gdeltTitle")}
        </h2>
        <p>{t("about.gdeltBody")}</p>
      </section>

      <section className="nusawatch-card space-y-3 p-6 text-sm leading-relaxed text-text-secondary">
        <h2 className="text-base font-semibold text-text-primary">
          {t("about.methodTitle")}
        </h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>{t("about.method1")}</li>
          <li>{t("about.method2")}</li>
          <li>{t("about.method3")}</li>
          <li>{t("about.method4")}</li>
          <li>{t("about.method5")}</li>
        </ul>
        <p className="border-t border-border pt-3 text-xs text-text-muted">
          {t("disclaimer.text")}
        </p>
      </section>
    </div>
  );
}
