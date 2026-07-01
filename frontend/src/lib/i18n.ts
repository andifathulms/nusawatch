/** Lightweight cookie-based i18n. Pure + shared (server & client safe).
 *  Server reads the locale via lib/i18n-server; client via lib/i18n-client. */

export const LOCALES = ["en", "id"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_COOKIE = "nw_locale";

export const LOCALE_LABEL: Record<Locale, string> = {
  en: "EN",
  id: "ID",
};

type Dict = Record<string, string>;

const en: Dict = {
  "nav.indonesia": "Indonesia",
  "nav.ikn": "IKN Watch",
  "nav.pulse": "Pulse",
  "nav.topic": "NarrativeMap",
  "nav.compare": "Compare",
  "nav.digest": "Digest",
  "nav.about": "About",

  "common.search": "Search",
  "common.live": "LIVE",
  "common.viewAll": "View all",
  "common.fullView": "Full view",
  "common.csv": "CSV",
  "common.watch": "Watch",

  "freshness.updated": "Updated",
  "freshness.ago": "ago",
  "freshness.justNow": "just now",
  "freshness.unit.m": "m",
  "freshness.unit.h": "h",
  "freshness.unit.d": "d",

  "momentum.accelerating": "accelerating",
  "momentum.steady": "steady",
  "momentum.cooling": "cooling",

  "hero.eyebrow": "Global Media Intelligence",
  "hero.titlePre": "How the world's media sees",
  "hero.country": "Indonesia",
  "hero.desc":
    "Real-time sentiment, volume, geography and language of global news coverage — analysed across millions of GDELT articles, not headlines.",

  "panel.movers.title": "Momentum · movers this week",
  "panel.movers.subtitle": "Coverage volume vs. the previous 7 days",
  "panel.movers.accelerating": "Accelerating",
  "panel.movers.cooling": "Cooling",
  "panel.movers.none": "None this week.",
  "panel.intel.title": "Coverage intelligence",
  "panel.language.title": "Tone by language",
  "panel.language.subtitle":
    "How each language's media frames Indonesia · last {days} days",
  "panel.outlet.title": "Who frames Indonesia how",
  "panel.outlet.subtitle":
    "Average tone by outlet · ranked by coverage · last {days} days",
  "panel.histogram.title": "Tone distribution",
  "panel.histogram.subtitle":
    "How polarized is the coverage? · tone spread · last {days} days",
  "panel.surge.title": "Pulse · surging now",
  "panel.surge.driving": "Driving this surge",
  "surge.quiet":
    "Quiet right now — no topic is running 2x above its 7-day baseline.",
  "surge.last": "Last surge",
  "panel.watchlist.title": "Your watchlist",
  "panel.watchlist.subtitle": "saved on this device",

  "chart.coverage.title": "Coverage volume — 90 days",
  "chart.coverage.subtitle": "Daily article count mentioning Indonesia",
  "chart.ikn.title": "IKN sentiment timeline",
  "chart.ikn.subtitle": "Tone of Nusantara / IKN coverage since 2022",

  "page.ikn.eyebrow": "Capital in the spotlight",
  "page.ikn.title": "IKN Watch",
  "page.ikn.desc":
    "How the world's media covers Ibu Kota Nusantara — Indonesia's new capital — tracked since 2022 across volume, sentiment and framing.",
  "page.pulse.eyebrow": "Real-time surge radar",
  "page.pulse.title": "PulseBoard",
  "page.pulse.desc":
    "What's surging in the world's media right now — driven by data, not editors. Auto-refreshes every 15 minutes.",
  "page.topic.eyebrow": "Topic intelligence",
  "page.topic.title": "NarrativeMap",
  "page.topic.desc":
    "Search any keyword to see its global coverage map, sentiment arc, languages, and top sources — how a story actually travels across the world's media.",
  "page.topic.popular": "Popular topics",
  "page.compare.eyebrow": "Side by side",
  "page.compare.title": "Compare",
  "page.compare.desc":
    "See how the world's media perceives two countries — or two topics — side by side, over your chosen window.",
  "compare.countries": "Countries",
  "compare.topics": "Topics",

  "page.digest.eyebrow": "Auto-generated · weekly",
  "page.digest.title": "Weekly Digest",
  "page.digest.desc":
    "The state of Indonesia's media coverage this week — composed automatically from the underlying signals.",
  "digest.headline.tone": "7-day tone",
  "digest.headline.articles": "Articles · 7d",
  "digest.headline.volume": "Volume vs. last week",
  "digest.headline.surges": "Active surges",
  "digest.section.movers": "Topics on the move",
  "digest.section.extremes": "Brightest & darkest",
  "digest.mostPositiveTopic": "Most positive topic",
  "digest.mostNegativeTopic": "Most negative topic",
  "digest.mostPositiveLanguage": "Warmest language",
  "digest.mostNegativeLanguage": "Coolest language",
  "digest.mostPositiveOutlet": "Warmest outlet",
  "digest.mostNegativeOutlet": "Coolest outlet",
  "digest.narrative":
    "Across the last 7 days, global coverage of Indonesia carried a {tone} tone with {articles} articles — volume is {trend} ({change} vs. the previous week). {surges} topics are actively surging.",
  "digest.empty": "Not enough data to compose this week's digest yet.",
};

const id: Dict = {
  "nav.indonesia": "Indonesia",
  "nav.ikn": "Pantau IKN",
  "nav.pulse": "Denyut",
  "nav.topic": "PetaNarasi",
  "nav.compare": "Bandingkan",
  "nav.digest": "Ringkasan",
  "nav.about": "Tentang",

  "common.search": "Cari",
  "common.live": "LANGSUNG",
  "common.viewAll": "Lihat semua",
  "common.fullView": "Tampilan penuh",
  "common.csv": "CSV",
  "common.watch": "Pantau",

  "freshness.updated": "Diperbarui",
  "freshness.ago": "lalu",
  "freshness.justNow": "baru saja",
  "freshness.unit.m": "mnt",
  "freshness.unit.h": "jam",
  "freshness.unit.d": "hr",

  "momentum.accelerating": "menanjak",
  "momentum.steady": "stabil",
  "momentum.cooling": "mereda",

  "hero.eyebrow": "Intelijen Media Global",
  "hero.titlePre": "Bagaimana media dunia memandang",
  "hero.country": "Indonesia",
  "hero.desc":
    "Sentimen, volume, geografi, dan bahasa pemberitaan global secara real-time — dianalisis dari jutaan artikel GDELT, bukan sekadar judul berita.",

  "panel.movers.title": "Momentum · sorotan minggu ini",
  "panel.movers.subtitle": "Volume pemberitaan vs. 7 hari sebelumnya",
  "panel.movers.accelerating": "Menanjak",
  "panel.movers.cooling": "Mereda",
  "panel.movers.none": "Tidak ada minggu ini.",
  "panel.intel.title": "Intelijen pemberitaan",
  "panel.language.title": "Nada per bahasa",
  "panel.language.subtitle":
    "Bagaimana tiap bahasa membingkai Indonesia · {days} hari terakhir",
  "panel.outlet.title": "Siapa membingkai Indonesia bagaimana",
  "panel.outlet.subtitle":
    "Rata-rata nada per media · diperingkat menurut volume · {days} hari terakhir",
  "panel.histogram.title": "Distribusi nada",
  "panel.histogram.subtitle":
    "Seberapa terpolarisasi pemberitaannya? · sebaran nada · {days} hari terakhir",
  "panel.surge.title": "Denyut · sedang melonjak",
  "panel.surge.driving": "Pemicu lonjakan ini",
  "surge.quiet":
    "Sedang tenang — belum ada topik yang melonjak 2x di atas rata-rata 7 harinya.",
  "surge.last": "Lonjakan terakhir",
  "panel.watchlist.title": "Daftar pantauan Anda",
  "panel.watchlist.subtitle": "tersimpan di perangkat ini",

  "chart.coverage.title": "Volume liputan — 90 hari",
  "chart.coverage.subtitle": "Jumlah artikel harian yang menyebut Indonesia",
  "chart.ikn.title": "Linimasa sentimen IKN",
  "chart.ikn.subtitle": "Nada liputan Nusantara / IKN sejak 2022",

  "page.ikn.eyebrow": "Ibu kota dalam sorotan",
  "page.ikn.title": "Pantau IKN",
  "page.ikn.desc":
    "Bagaimana media dunia meliput Ibu Kota Nusantara — ibu kota baru Indonesia — dipantau sejak 2022 mencakup volume, sentimen, dan pembingkaian.",
  "page.pulse.eyebrow": "Radar lonjakan real-time",
  "page.pulse.title": "Papan Denyut",
  "page.pulse.desc":
    "Apa yang sedang melonjak di media dunia saat ini — digerakkan oleh data, bukan editor. Diperbarui otomatis tiap 15 menit.",
  "page.topic.eyebrow": "Intelijen topik",
  "page.topic.title": "PetaNarasi",
  "page.topic.desc":
    "Cari kata kunci apa pun untuk melihat peta liputan globalnya, lengkung sentimen, bahasa, dan sumber utama — bagaimana sebuah cerita benar-benar menyebar di media dunia.",
  "page.topic.popular": "Topik populer",
  "page.compare.eyebrow": "Berdampingan",
  "page.compare.title": "Bandingkan",
  "page.compare.desc":
    "Lihat bagaimana media dunia memersepsikan dua negara — atau dua topik — berdampingan, pada rentang waktu pilihan Anda.",
  "compare.countries": "Negara",
  "compare.topics": "Topik",

  "page.digest.eyebrow": "Dibuat otomatis · mingguan",
  "page.digest.title": "Ringkasan Mingguan",
  "page.digest.desc":
    "Kondisi liputan media tentang Indonesia minggu ini — disusun otomatis dari sinyal yang mendasarinya.",
  "digest.headline.tone": "Nada 7 hari",
  "digest.headline.articles": "Artikel · 7h",
  "digest.headline.volume": "Volume vs. minggu lalu",
  "digest.headline.surges": "Lonjakan aktif",
  "digest.section.movers": "Topik yang bergerak",
  "digest.section.extremes": "Tercerah & tergelap",
  "digest.mostPositiveTopic": "Topik paling positif",
  "digest.mostNegativeTopic": "Topik paling negatif",
  "digest.mostPositiveLanguage": "Bahasa terhangat",
  "digest.mostNegativeLanguage": "Bahasa terdingin",
  "digest.mostPositiveOutlet": "Media terhangat",
  "digest.mostNegativeOutlet": "Media terdingin",
  "digest.narrative":
    "Selama 7 hari terakhir, liputan global tentang Indonesia bernada {tone} dengan {articles} artikel — volumenya {trend} ({change} dibanding minggu sebelumnya). {surges} topik sedang melonjak aktif.",
  "digest.empty": "Data belum cukup untuk menyusun ringkasan minggu ini.",
};

export const DICTIONARIES: Record<Locale, Dict> = { en, id };

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

/** Translate a key with optional {var} interpolation. Falls back to EN, then key. */
export function translate(
  locale: Locale,
  key: string,
  vars?: Record<string, string | number>,
): string {
  let s = DICTIONARIES[locale]?.[key] ?? DICTIONARIES.en[key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      s = s.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
    }
  }
  return s;
}

export type TFunction = (
  key: string,
  vars?: Record<string, string | number>,
) => string;
