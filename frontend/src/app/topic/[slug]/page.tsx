import { getTopicSearch } from "@/lib/api";
import { TopicSearch } from "@/components/topic/TopicSearch";
import { TopicDetail } from "@/components/topic/TopicDetail";

export const revalidate = 600;

function deslug(slug: string): string {
  return decodeURIComponent(slug).replace(/-/g, " ");
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}) {
  const q = deslug(params.slug);
  const title = `${q} — NarrativeMap — NusaWatch`;
  const description = `Global media coverage intelligence for "${q}" — sentiment, volume, geography and languages.`;
  return {
    title,
    description,
    openGraph: { title, description, type: "article" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function TopicDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const query = deslug(params.slug);
  const report = await getTopicSearch(query).catch(() => null);

  return (
    <div className="space-y-6">
      <TopicSearch initial={query} />
      {report ? (
        <TopicDetail report={report} />
      ) : (
        <div className="nusawatch-card p-6 text-sm text-text-muted">
          Could not load coverage for &quot;{query}&quot;. The GDELT DOC API may be
          throttling — try again shortly.
        </div>
      )}
    </div>
  );
}
