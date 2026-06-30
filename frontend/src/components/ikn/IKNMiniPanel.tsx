import Link from "next/link";
import { getIKNSummary } from "@/lib/api";
import { ToneScore } from "@/components/ui/ToneScore";
import { formatNumber } from "@/lib/utils";

/** Compact IKN summary for the homepage two-column footer. Server component. */
export async function IKNMiniPanel() {
  const summary = await getIKNSummary().catch(() => null);

  return (
    <div className="nusawatch-card nusawatch-card-hover p-5">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-sm font-semibold">
          <span className="text-signal-blue">◈</span> IKN Watch
        </h3>
        <Link
          href="/ikn"
          className="text-xs text-signal-blue transition-colors hover:text-signal-blue-bright"
        >
          Full view →
        </Link>
      </div>
      {summary ? (
        <div className="mt-4 flex items-end gap-6">
          <div>
            <div className="text-xs text-text-muted">Tone · 30d</div>
            <div className="data-num text-3xl">
              <ToneScore value={summary.avg_tone_30d} showBar />
            </div>
          </div>
          <div>
            <div className="text-xs text-text-muted">Articles · 30d</div>
            <div className="data-num text-3xl">
              {formatNumber(summary.articles_30d)}
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-4 text-sm text-text-muted">No IKN data yet.</div>
      )}
    </div>
  );
}
