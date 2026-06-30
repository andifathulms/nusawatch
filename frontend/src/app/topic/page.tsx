import { TopicSearch } from "@/components/topic/TopicSearch";
import { PageHeader } from "@/components/ui/PageHeader";
import { WatchButton } from "@/components/ui/WatchButton";

export const metadata = {
  title: "NarrativeMap — NusaWatch",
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
      <PageHeader
        eyebrow="Topic intelligence"
        title="NarrativeMap"
        description="Search any keyword to see its global coverage map, sentiment arc, languages, and top sources — how a story actually travels across the world's media."
      />

      <TopicSearch />

      <div className="nusawatch-card p-5">
        <h3 className="eyebrow mb-3">Popular topics</h3>
        <div className="flex flex-wrap gap-2">
          {POPULAR.map((t) => (
            <span
              key={t}
              className="chip gap-1 pr-1.5 hover:border-signal-blue hover:text-text-primary"
            >
              <a
                href={`/topic/${encodeURIComponent(t.toLowerCase().replace(/\s+/g, "-"))}`}
                className="transition-colors hover:text-text-primary"
              >
                {t}
              </a>
              <WatchButton topic={t} size="sm" />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
