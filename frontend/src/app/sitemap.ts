import type { MetadataRoute } from "next";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

// Pre-cached popular topics + ASEAN comparisons get their own sitemap entries.
const POPULAR_TOPICS = [
  "palm-oil",
  "rupiah",
  "prabowo",
  "asean-summit",
  "papua",
  "nickel",
  "deforestation",
];

const COMPARISONS = ["id-vs-my", "id-vs-vn", "id-vs-th", "id-vs-ph"];

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPaths = ["", "/ikn", "/pulse", "/topic", "/compare", "/about"];

  const now = new Date();

  return [
    ...staticPaths.map((path) => ({
      url: `${SITE_URL}${path}`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: path === "" ? 1 : 0.8,
    })),
    ...POPULAR_TOPICS.map((slug) => ({
      url: `${SITE_URL}/topic/${slug}`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.6,
    })),
    ...COMPARISONS.map((matchup) => ({
      url: `${SITE_URL}/compare/${matchup}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.5,
    })),
  ];
}
