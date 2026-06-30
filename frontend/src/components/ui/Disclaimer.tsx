/** Required on every page per the GDELT data-quality rules. */
export function Disclaimer() {
  return (
    <footer className="mx-auto max-w-7xl px-4 py-8">
      <p className="border-t border-border pt-4 text-xs text-text-muted">
        Data sourced from GDELT Project. Aggregated signals only — not a
        substitute for primary source verification. GDELT field accuracy is
        ~55%; NusaWatch is a trend intelligence tool, not a fact database.
      </p>
    </footer>
  );
}
