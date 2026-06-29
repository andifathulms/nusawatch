import { IndonesiaLens } from "@/components/indonesia/IndonesiaLens";
import { IKNMiniPanel } from "@/components/ikn/IKNMiniPanel";
import { SurgeFeed } from "@/components/pulse/SurgeFeed";
import { getPulseSurges } from "@/lib/api";

export const revalidate = 300;

export default async function HomePage() {
  const surges = await getPulseSurges().catch(() => ({ results: [] }));

  return (
    <div className="space-y-6">
      <IndonesiaLens />

      <div className="grid gap-4 lg:grid-cols-2">
        <IKNMiniPanel />
        <div className="sorot-card p-5">
          <h3 className="mb-3 text-sm font-semibold">Pulse — surging now</h3>
          <SurgeFeed surges={surges.results} compact />
        </div>
      </div>
    </div>
  );
}
