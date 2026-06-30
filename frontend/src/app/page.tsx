import Link from "next/link";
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
        <div className="nusawatch-card p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-semibold">
              <span className="text-surge-purple">◆</span> Pulse · surging now
            </h3>
            <Link
              href="/pulse"
              className="text-xs text-signal-blue transition-colors hover:text-signal-blue-bright"
            >
              View all →
            </Link>
          </div>
          <SurgeFeed surges={surges.results} compact />
        </div>
      </div>
    </div>
  );
}
