/** All backend API calls live here — never fetch inline in components. */

// Server components run inside the container and must reach the backend over the
// Docker network (INTERNAL_API_URL); the browser must reach it via the published
// host port (NEXT_PUBLIC_API_URL).
const API_BASE =
  (typeof window === "undefined"
    ? process.env.INTERNAL_API_URL || process.env.NEXT_PUBLIC_API_URL
    : process.env.NEXT_PUBLIC_API_URL) || "http://localhost:8000";

async function apiGet<T>(path: string, revalidate = 300): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    next: { revalidate },
    headers: { Accept: "application/json" },
  });
  if (!res.ok) {
    throw new Error(`API ${path} failed: ${res.status}`);
  }
  return res.json();
}

// ---- Shared shapes ----------------------------------------------------------

export type TimePoint = {
  date: string;
  article_count: number;
  avg_tone: number | null;
};

export type SourceCountry = { country: string; count: number };
export type TopicCount = { topic: string; count: number };

export type Surge = {
  id: number;
  topic_query: string;
  detected_at: string;
  baseline_volume: number;
  current_volume: number;
  surge_ratio: number;
  primary_country: string;
  avg_tone: number | null;
  is_active: boolean;
};

// ---- Indonesia Lens ---------------------------------------------------------

export type IndonesiaSummary = {
  topic: string;
  sentiment: { tone_7d: number | null; tone_30d: number | null };
  volume: { articles_7d: number; articles_30d: number; articles_90d: number };
  topic_breakdown: TopicCount[];
  disclaimer: string;
};

export const getIndonesiaSummary = () =>
  apiGet<IndonesiaSummary>("/api/indonesia/summary/");

export const getIndonesiaSentimentHistory = (days = 90) =>
  apiGet<{ results: TimePoint[] }>(
    `/api/indonesia/sentiment/history/?days=${days}`,
  );

export const getIndonesiaSources = (days = 7) =>
  apiGet<{ results: SourceCountry[] }>(`/api/indonesia/sources/?days=${days}`);

export const getIndonesiaTopics = (days = 30) =>
  apiGet<{ results: TopicCount[] }>(`/api/indonesia/topics/?days=${days}`);

export type LanguageCount = { language: string; count: number };
export const getIndonesiaLanguages = (days = 7) =>
  apiGet<{ results: LanguageCount[] }>(`/api/indonesia/languages/?days=${days}`);

// ---- Language sentiment split (#7) & Outlet bias lens (#8) -------------------

export type LanguageTone = {
  language: string;
  count: number;
  avg_tone: number | null;
};
export const getLanguageSentiment = (days = 90, topic?: string) =>
  apiGet<{ results: LanguageTone[] }>(
    `/api/indonesia/languages/sentiment/?days=${days}${
      topic ? `&topic=${encodeURIComponent(topic)}` : ""
    }`,
  );

export type OutletTone = {
  domain: string;
  country: string;
  count: number;
  avg_tone: number | null;
};
export const getOutlets = (days = 90, limit = 12, topic?: string) =>
  apiGet<{ results: OutletTone[] }>(
    `/api/indonesia/outlets/?days=${days}&limit=${limit}${
      topic ? `&topic=${encodeURIComponent(topic)}` : ""
    }`,
  );

// Tone distribution histogram (#9).
export type ToneBucket = { bin_start: number; bin_end: number; count: number };
export type ToneDistribution = {
  buckets: ToneBucket[];
  total: number;
  mean: number | null;
  share_positive: number | null;
  share_negative: number | null;
};
export const getToneDistribution = (days = 90, topic?: string) =>
  apiGet<ToneDistribution>(
    `/api/indonesia/tone/distribution/?days=${days}${
      topic ? `&topic=${encodeURIComponent(topic)}` : ""
    }`,
  );

// Momentum / velocity (#11).
export type Momentum = {
  topic: string;
  window_days: number;
  current_volume: number;
  previous_volume: number;
  change_pct: number | null;
  velocity_per_day: number;
  trend: "accelerating" | "steady" | "cooling";
  avg_tone?: number | null;
};
export const getMovers = (window = 7) =>
  apiGet<{
    window_days: number;
    accelerating: Momentum[];
    cooling: Momentum[];
  }>(`/api/indonesia/movers/?window=${window}`);

// ---- Meta: data freshness + weekly digest -----------------------------------

export type Freshness = {
  as_of: string | null;
  sources: {
    events: string | null;
    mentions: string | null;
    snapshots: string | null;
  };
};
export const getFreshness = () => apiGet<Freshness>("/api/meta/freshness/", 0);

export type DigestTopic = { topic: string; avg_tone: number; volume: number };
export type DigestLanguage = {
  language: string;
  count: number;
  avg_tone: number | null;
};
export type DigestOutlet = {
  domain: string;
  country: string;
  count: number;
  avg_tone: number | null;
};
export type WeeklyDigest = {
  period_days: number;
  headline: {
    tone_7d: number | null;
    tone_30d: number | null;
    articles_7d: number;
    volume_change_pct: number | null;
    volume_trend: Momentum["trend"] | null;
    active_surges: number;
  };
  accelerating: Momentum[];
  cooling: Momentum[];
  most_positive_topic: DigestTopic | null;
  most_negative_topic: DigestTopic | null;
  most_positive_language: DigestLanguage | null;
  most_negative_language: DigestLanguage | null;
  most_positive_outlet: DigestOutlet | null;
  most_negative_outlet: DigestOutlet | null;
  as_of: string | null;
};
export const getWeeklyDigest = () =>
  apiGet<WeeklyDigest>("/api/meta/digest/weekly/", 300);

// ---- IKN Watch --------------------------------------------------------------

export type IKNSummary = {
  topic: string;
  avg_tone_30d: number | null;
  articles_30d: number;
  sources: SourceCountry[];
  disclaimer: string;
};

export const getIKNSummary = () => apiGet<IKNSummary>("/api/ikn/summary/");

export const getIKNSentimentHistory = (days = 1095) =>
  apiGet<{ results: TimePoint[] }>(`/api/ikn/sentiment/history/?days=${days}`);

export type FrameCount = { frame: string; count: number };
export const getIKNFraming = () =>
  apiGet<{ frames: FrameCount[]; total: number }>("/api/ikn/framing/");

export type Article = {
  article_url: string;
  article_date: string;
  source_domain: string;
  source_country: string;
  language: string;
  tone: number | null;
  topic_query: string;
};
export const getIKNArticles = (limit = 10) =>
  apiGet<{ results: Article[] }>(`/api/ikn/articles/?limit=${limit}`);

// ---- PulseBoard -------------------------------------------------------------

export const getPulseSurges = (onlyIndonesia = false) =>
  apiGet<{ results: Surge[]; most_recent: Surge | null }>(
    `/api/pulse/surges/${onlyIndonesia ? "?indonesia=1" : ""}`,
    0, // never cache the live feed
  );

export type HeatPoint = { country: string; volume: number; avg_tone: number | null };
export const getPulseHeatmap = () =>
  apiGet<{ results: HeatPoint[] }>("/api/pulse/heatmap/", 0);

// Driver articles — the "why" behind a surge (#10) or a topic's coverage.
export type DriverArticle = {
  url: string;
  domain: string;
  country: string;
  language: string;
  tone: number | null;
  date: string;
};
/** @deprecated use DriverArticle */
export type SurgeArticle = DriverArticle;
export const getSurgeArticles = (id: number, limit = 4) =>
  apiGet<{ surge_id: number; topic_query: string; results: DriverArticle[] }>(
    `/api/pulse/surges/${id}/articles/?limit=${limit}`,
    0,
  );

export type Extreme = { topic: string; avg_tone: number; article_count: number };
export const getPulseExtremes = () =>
  apiGet<{ most_positive: Extreme | null; most_negative: Extreme | null }>(
    "/api/pulse/extremes/",
    0,
  );

// ---- NarrativeMap -----------------------------------------------------------

export type TopicArticle = {
  url: string;
  title: string;
  domain: string;
  language: string;
  sourcecountry: string;
  seendate: string;
  socialimage: string;
};

export type TopicReport = {
  query: string;
  article_count: number;
  source_countries: SourceCountry[];
  languages: { language: string; count: number }[];
  top_domains: { domain: string; count: number }[];
  articles: TopicArticle[];
  local_history: TimePoint[];
  momentum: Momentum | null;
  surge: { surge_ratio: number; primary_country: string } | null;
  drivers: DriverArticle[];
  disclaimer: string;
};

export const getTopicSearch = (q: string, timespan = "7d") =>
  apiGet<TopicReport>(
    `/api/topic/search/?q=${encodeURIComponent(q)}&timespan=${timespan}`,
  );

export const getTopicMap = (q: string) =>
  apiGet<{ query: string; results: SourceCountry[] }>(
    `/api/topic/map/?q=${encodeURIComponent(q)}`,
  );

export const getTopicTimeline = (q: string, days = 90) =>
  apiGet<{ query: string; results: TimePoint[] }>(
    `/api/topic/timeline/?q=${encodeURIComponent(q)}&days=${days}`,
  );

// ---- Compare ----------------------------------------------------------------

export type CountrySummary = {
  country: string;
  article_count: number;
  event_count: number;
  avg_tone: number | null;
  reliable: boolean;
};

export const getCompare = (a: string, b: string, days = 30) =>
  apiGet<{ a: CountrySummary; b: CountrySummary; days: number; disclaimer: string }>(
    `/api/compare/?a=${a}&b=${b}&days=${days}`,
  );

// Topic-vs-topic compare (#12).
export type TopicCompareSummary = {
  topic: string;
  article_count: number;
  avg_tone: number | null;
  momentum: Momentum | null;
  history: TimePoint[];
  source_countries: SourceCountry[];
  languages: { language: string; count: number }[];
  reliable: boolean;
};
export const getTopicCompare = (a: string, b: string, days = 30) =>
  apiGet<{
    a: TopicCompareSummary;
    b: TopicCompareSummary;
    days: number;
    disclaimer: string;
  }>(
    `/api/compare/topics/?a=${encodeURIComponent(a)}&b=${encodeURIComponent(
      b,
    )}&days=${days}`,
  );
