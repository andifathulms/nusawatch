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

  "section.sources.title": "Who covers Indonesia",
  "section.sources.subtitle": "Source country by article volume, last 7 days",
  "section.topics.title": "Topic breakdown",
  "section.topics.subtitle": "Top themes, last 30 days",
  "section.languages.title": "Language breakdown",
  "section.languages.subtitle": "Languages covering Indonesia, last 7 days",
  "section.framing.title": "Framing analysis",
  "section.framing.subtitle": "{total} recent articles · keyword-classified (v1)",

  "stat.articles7d": "Articles · 7d",
  "stat.articles30d": "Articles · 30d",
  "stat.articles90d": "Articles · 90d",
  "stat.trackedTopics": "Tracked topics",
  "stat.watchedKeywords": "watched keywords",
  "stat.tone30d": "Tone · 30d",
  "stat.frames": "Frames",
  "stat.samples": "Samples",

  "disclaimer.text":
    "Data sourced from GDELT Project. Aggregated signals only — not a substitute for primary source verification. GDELT field accuracy is ~55%; NusaWatch is a trend intelligence tool, not a fact database.",

  "about.title": "About NusaWatch",
  "about.intro":
    "NusaWatch is a global media intelligence platform. It lets you observe the observers.",
  "about.whatTitle": "What is NusaWatch?",
  "about.whatBody":
    "Most people consume news passively. NusaWatch flips this — instead of reading the news, you watch how the news itself behaves: where coverage surges, what tone it takes, which languages carry it, and what it says about the places and topics you care about. The initial focus is Indonesia and IKN/Nusantara, but the architecture supports any country or topic.",
  "about.gdeltTitle": "What is GDELT?",
  "about.gdeltBody":
    "The Global Database of Events, Language, and Tone (GDELT) monitors news media in 100+ languages across 245 countries, updated every 15 minutes. It tracks events, themes, people, organizations, locations, and tone for tens of millions of articles per year.",
  "about.methodTitle": "Methodology & limitations",
  "about.method1":
    "GDELT field accuracy is approximately 55%. Always read aggregates, never individual rows.",
  "about.method2": "There is a strong bias toward English and Western sources.",
  "about.method3":
    "The same event appears across many outlets — metrics are de-duplicated aggregates, not unique-event counts.",
  "about.method4":
    "Tone is a sentiment proxy on a −10 (very negative) to +10 (very positive) scale, shown to one decimal.",
  "about.method5": "All time-series are labelled WIB (UTC+7).",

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

  "section.sources.title": "Siapa yang meliput Indonesia",
  "section.sources.subtitle": "Negara sumber menurut volume artikel, 7 hari terakhir",
  "section.topics.title": "Rincian topik",
  "section.topics.subtitle": "Tema teratas, 30 hari terakhir",
  "section.languages.title": "Rincian bahasa",
  "section.languages.subtitle": "Bahasa yang meliput Indonesia, 7 hari terakhir",
  "section.framing.title": "Analisis pembingkaian",
  "section.framing.subtitle": "{total} artikel terkini · diklasifikasi kata kunci (v1)",

  "stat.articles7d": "Artikel · 7h",
  "stat.articles30d": "Artikel · 30h",
  "stat.articles90d": "Artikel · 90h",
  "stat.trackedTopics": "Topik dipantau",
  "stat.watchedKeywords": "kata kunci dipantau",
  "stat.tone30d": "Nada · 30h",
  "stat.frames": "Bingkai",
  "stat.samples": "Sampel",

  "disclaimer.text":
    "Data bersumber dari GDELT Project. Hanya sinyal agregat — bukan pengganti verifikasi sumber primer. Akurasi bidang GDELT ~55%; NusaWatch adalah alat intelijen tren, bukan basis data fakta.",

  "about.title": "Tentang NusaWatch",
  "about.intro":
    "NusaWatch adalah platform intelijen media global. Ia memungkinkan Anda mengamati sang pengamat.",
  "about.whatTitle": "Apa itu NusaWatch?",
  "about.whatBody":
    "Kebanyakan orang mengonsumsi berita secara pasif. NusaWatch membaliknya — alih-alih membaca berita, Anda mengamati bagaimana berita itu sendiri berperilaku: di mana liputan melonjak, nada apa yang diambil, bahasa apa yang membawanya, dan apa artinya bagi tempat dan topik yang Anda pedulikan. Fokus awalnya adalah Indonesia dan IKN/Nusantara, tetapi arsitekturnya mendukung negara atau topik apa pun.",
  "about.gdeltTitle": "Apa itu GDELT?",
  "about.gdeltBody":
    "Global Database of Events, Language, and Tone (GDELT) memantau media berita dalam 100+ bahasa di 245 negara, diperbarui tiap 15 menit. Ia melacak peristiwa, tema, tokoh, organisasi, lokasi, dan nada untuk puluhan juta artikel per tahun.",
  "about.methodTitle": "Metodologi & keterbatasan",
  "about.method1":
    "Akurasi bidang GDELT sekitar 55%. Selalu baca agregat, jangan baris tunggal.",
  "about.method2": "Ada bias kuat terhadap sumber berbahasa Inggris dan Barat.",
  "about.method3":
    "Peristiwa yang sama muncul di banyak media — metrik adalah agregat terdeduplikasi, bukan hitungan peristiwa unik.",
  "about.method4":
    "Nada adalah proksi sentimen pada skala −10 (sangat negatif) hingga +10 (sangat positif), ditampilkan satu desimal.",
  "about.method5": "Semua deret waktu berlabel WIB (UTC+7).",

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
