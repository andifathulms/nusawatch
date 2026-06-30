import type { DriverArticle } from "@/lib/api";
import { ToneScore } from "./ToneScore";

/** Shared list of "driver" articles — the why behind a surge (#10) or a
 *  topic's coverage. Used by the Pulse surge feed and topic reports. */
export function DriverArticleList({
  articles,
  emptyText = "No sample articles available.",
}: {
  articles: DriverArticle[];
  emptyText?: string;
}) {
  if (!articles.length) {
    return <div className="text-xs text-text-muted">{emptyText}</div>;
  }
  return (
    <ul className="space-y-1.5">
      {articles.map((a, i) => (
        <li key={`${a.url}-${i}`} className="flex items-center gap-2">
          {a.tone !== null && <ToneScore value={a.tone} />}
          <a
            href={a.url}
            target="_blank"
            rel="noopener noreferrer"
            className="min-w-0 flex-1 truncate text-xs text-signal-blue transition-colors hover:text-signal-blue-bright"
            title={a.url}
          >
            {a.domain || a.url}
          </a>
          {a.date && (
            <span className="shrink-0 text-[10px] text-text-muted">{a.date}</span>
          )}
        </li>
      ))}
    </ul>
  );
}
