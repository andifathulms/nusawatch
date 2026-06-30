import type { Article } from "@/lib/api";
import { ToneScore } from "@/components/ui/ToneScore";
import { CountryFlag } from "@/components/ui/CountryFlag";
import { TIMEZONE_LABEL } from "@/lib/utils";

/** Recent article samples with tone label + source country flag. */
export function ArticleSamples({ articles }: { articles: Article[] }) {
  return (
    <div className="nusawatch-card p-5">
      <h3 className="mb-3 text-sm font-semibold">Recent IKN articles</h3>
      {articles.length ? (
        <ul className="divide-y divide-border">
          {articles.map((a) => (
            <li key={a.article_url} className="py-3">
              <a
                href={a.article_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-text-primary hover:text-signal-blue"
              >
                {a.source_domain || a.article_url}
              </a>
              <div className="mt-1 flex items-center gap-3 text-xs text-text-muted">
                {a.source_country && <CountryFlag code={a.source_country.slice(0, 2)} />}
                <span>{a.language}</span>
                <span>
                  {new Date(a.article_date).toLocaleDateString("en-US")} {TIMEZONE_LABEL}
                </span>
                {a.tone != null && <ToneScore value={a.tone} />}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-text-muted">
          No article samples yet — run a DOC API fetch for IKN topics.
        </p>
      )}
    </div>
  );
}
