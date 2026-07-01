import Link from "next/link";
import { getPulseSurges } from "@/lib/api";
import { formatSurge } from "@/lib/utils";
import { CountryFlag } from "@/components/ui/CountryFlag";

/** Global marquee of currently-surging topics. Renders nothing if quiet or the
 *  backend is unreachable, so it never blocks a page. Server component. */
export async function SurgeTicker() {
  const surges = await getPulseSurges().catch(() => ({
    results: [],
    most_recent: null,
  }));
  const items = surges.results.slice(0, 12);
  if (!items.length) return null;

  // Duplicate the list so the marquee can loop seamlessly (-50% translate).
  const loop = [...items, ...items];

  return (
    <div className="group relative overflow-hidden border-b border-border bg-void-deep/60">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-void-deep to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-void-deep to-transparent" />
      <div className="mx-auto flex max-w-7xl items-center px-4">
        <span className="eyebrow z-20 mr-4 shrink-0 text-surge-purple">
          ◆ Surging
        </span>
        <div className="flex w-full overflow-hidden py-2">
          <div className="flex shrink-0 animate-marquee items-center gap-6 group-hover:[animation-play-state:paused]">
            {loop.map((s, i) => (
              <Link
                key={`${s.id}-${i}`}
                href="/pulse"
                className="flex shrink-0 items-center gap-2 text-sm text-text-secondary transition-colors hover:text-text-primary"
              >
                {s.primary_country && <CountryFlag code={s.primary_country} />}
                <span className="capitalize">{s.topic_query}</span>
                <span className="data-num text-xs font-medium text-surge-purple">
                  ↑{formatSurge(s.surge_ratio)}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
