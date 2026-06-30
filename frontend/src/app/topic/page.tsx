import { TopicSearch } from "@/components/topic/TopicSearch";
import { PageHeader } from "@/components/ui/PageHeader";
import { WatchButton } from "@/components/ui/WatchButton";
import { getT } from "@/lib/i18n-server";
import { topicSlug } from "@/lib/utils";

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
  const t = getT();
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t("page.topic.eyebrow")}
        title={t("page.topic.title")}
        description={t("page.topic.desc")}
      />

      <TopicSearch />

      <div className="nusawatch-card p-5">
        <h3 className="eyebrow mb-3">{t("page.topic.popular")}</h3>
        <div className="flex flex-wrap gap-2">
          {POPULAR.map((topic) => (
            <span
              key={topic}
              className="chip gap-1 pr-1.5 hover:border-signal-blue hover:text-text-primary"
            >
              <a
                href={`/topic/${topicSlug(topic)}`}
                className="transition-colors hover:text-text-primary"
              >
                {topic}
              </a>
              <WatchButton topic={topic} size="sm" />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
