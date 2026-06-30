import { notFound } from "next/navigation";
import { getCompare } from "@/lib/api";
import { CountryCompare } from "@/components/compare/CountryCompare";
import { ComparePanel } from "@/components/compare/ComparePanel";

export const revalidate = 600;

function parseMatchup(matchup: string): [string, string] | null {
  const m = decodeURIComponent(matchup).match(/^([a-z]{2})-vs-([a-z]{2})$/i);
  if (!m) return null;
  return [m[1].toUpperCase(), m[2].toUpperCase()];
}

export async function generateMetadata({
  params,
}: {
  params: { matchup: string };
}) {
  const pair = parseMatchup(params.matchup);
  const title = pair ? `${pair[0]} vs ${pair[1]}` : "Compare";
  return { title: `${title} — NusaWatch`, description: `Media perception: ${title}.` };
}

export default async function MatchupPage({
  params,
}: {
  params: { matchup: string };
}) {
  const pair = parseMatchup(params.matchup);
  if (!pair) notFound();
  const [a, b] = pair;

  const data = await getCompare(a, b).catch(() => null);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl">
          {a} <span className="text-text-muted">vs</span> {b}
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Media perception over the last {data?.days ?? 30} days.
        </p>
      </header>

      <CountryCompare a={a} b={b} />

      {data ? (
        <div className="grid gap-4 md:grid-cols-2">
          <ComparePanel data={data.a} />
          <ComparePanel data={data.b} />
        </div>
      ) : (
        <div className="nusawatch-card p-6 text-sm text-text-muted">
          Could not load comparison data. Is the backend running?
        </div>
      )}
    </div>
  );
}
