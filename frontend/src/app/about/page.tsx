export const metadata = {
  title: "About — NusaWatch",
  description: "What NusaWatch is, what GDELT is, and how to read the signals.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <h1 className="text-2xl">About NusaWatch</h1>
        <p className="mt-1 text-sm text-text-secondary">
          NusaWatch (Indonesian: <em>spotlight</em>) is a global media intelligence
          platform. It lets you observe the observers.
        </p>
      </header>

      <section className="nusawatch-card space-y-3 p-6 text-sm leading-relaxed text-text-secondary">
        <h2 className="text-base font-semibold text-text-primary">What is NusaWatch?</h2>
        <p>
          Most people consume news passively. NusaWatch flips this — instead of reading
          the news, you watch how the news itself behaves: where coverage surges,
          what tone it takes, which languages carry it, and what it says about the
          places and topics you care about. The initial focus is Indonesia and
          IKN/Nusantara, but the architecture supports any country or topic.
        </p>
      </section>

      <section className="nusawatch-card space-y-3 p-6 text-sm leading-relaxed text-text-secondary">
        <h2 className="text-base font-semibold text-text-primary">What is GDELT?</h2>
        <p>
          The Global Database of Events, Language, and Tone (GDELT) monitors news
          media in 100+ languages across 245 countries, updated every 15 minutes.
          It tracks events, themes, people, organizations, locations, and tone for
          tens of millions of articles per year.
        </p>
      </section>

      <section className="nusawatch-card space-y-3 p-6 text-sm leading-relaxed text-text-secondary">
        <h2 className="text-base font-semibold text-text-primary">
          Methodology &amp; limitations
        </h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            GDELT field accuracy is approximately 55%. Always read aggregates, never
            individual rows.
          </li>
          <li>There is a strong bias toward English and Western sources.</li>
          <li>
            The same event appears across many outlets — metrics are de-duplicated
            aggregates, not unique-event counts.
          </li>
          <li>
            Tone is a sentiment proxy on a −10 (very negative) to +10 (very
            positive) scale, shown to one decimal.
          </li>
          <li>All time-series are labelled WIB (UTC+7).</li>
        </ul>
        <p className="border-t border-border pt-3 text-xs text-text-muted">
          Data sourced from GDELT Project. Aggregated signals only — not a
          substitute for primary source verification. NusaWatch is a trend intelligence
          tool, not a fact database.
        </p>
      </section>
    </div>
  );
}
