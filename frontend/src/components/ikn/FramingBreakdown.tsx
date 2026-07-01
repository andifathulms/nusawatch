import { BarList } from "@/components/charts/BarList";
import { getT } from "@/lib/i18n-server";
import type { FrameCount } from "@/lib/api";
import { FRAME_COLORS, FRAME_LABELS } from "@/lib/gdelt";

/** How IKN coverage is framed: investment / environment / political / etc. */
export function FramingBreakdown({
  frames,
  total,
}: {
  frames: FrameCount[];
  total: number;
}) {
  const t = getT();
  const items = frames
    .filter((f) => f.count > 0)
    .sort((a, b) => b.count - a.count)
    .map((f) => ({
      label: FRAME_LABELS[f.frame] ?? f.frame,
      value: f.count,
      color: FRAME_COLORS[f.frame],
    }));

  return (
    <div className="nusawatch-card p-5">
      <h3 className="mb-1 text-sm font-semibold">{t("section.framing.title")}</h3>
      <p className="mb-3 text-xs text-text-muted">
        {t("section.framing.subtitle", { total })}
      </p>
      {items.length ? (
        <BarList items={items} />
      ) : (
        <div className="py-8 text-center text-sm text-text-muted">
          No framed articles yet.
        </div>
      )}
    </div>
  );
}
