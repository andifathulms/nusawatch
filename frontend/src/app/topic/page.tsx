import { TopicSearch } from "@/components/topic/TopicSearch";

export const metadata = {
  title: "NarrativeMap — Sorot",
  description: "Search any topic and see how it spreads across global media.",
};

const POPULAR = [
  "palm oil",
  "rupiah",
  "Prabowo",
  "ASEAN summit",
  "Papua",
  "Bali tourism",
  "nickel",
  "deforestation",
];

export default function TopicLandingPage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl">NarrativeMap</h1>
        <p className="mt-1 text-sm text-text-secondary">
          Topic intelligence — search any keyword to see its global coverage map,
          sentiment arc, languages, and top sources.
        </p>
      </header>

      <TopicSearch />

      <div className="sorot-card p-5">
        <h3 className="mb-3 text-sm font-semibold">Popular topics</h3>
        <div className="flex flex-wrap gap-2">
          {POPULAR.map((t) => (
            <a
              key={t}
              href={`/topic/${encodeURIComponent(t.toLowerCase().replace(/\s+/g, "-"))}`}
              className="rounded-full border border-border px-3 py-1 text-sm text-text-secondary hover:border-signal-blue hover:text-text-primary"
            >
              {t}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
