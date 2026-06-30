# PRD — NusaWatch

> **NusaWatch** (Indonesian: spotlight) — a global media intelligence platform that tracks
> how the world's news covers countries, topics, and events in real time.
> Powered by GDELT. Built for anyone who wants signal before it becomes noise.

---

## Vision

Most people consume news passively. NusaWatch flips this — it lets you *observe the observers*.
Instead of reading the news, you watch how the news itself behaves: where it surges,
what tone it takes, which languages carry it, and what it says about the places and
topics you care about.

The initial focus is Indonesia and IKN/Nusantara, giving NusaWatch a unique local identity
no Western platform has. But the architecture supports any country or topic globally.

---

## Target Users

| User | Need |
|---|---|
| Indonesian professionals & curious public | "How does the world see us right now?" |
| OIKN / government analysts | Track IKN media perception for policy context |
| Journalists & researchers | Topic intelligence, source discovery, trend detection |
| Investors & business | Country risk signals, sentiment before decisions |
| TikTok / content creators | Data-driven story angles about Indonesia |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Django 5 + Django REST Framework |
| Task Queue | Celery + Redis |
| Database | PostgreSQL 16 + TimescaleDB (for time-series) |
| Frontend | Next.js 14 (App Router) |
| Styling | Tailwind CSS |
| Charts | Recharts + D3.js |
| Maps | Leaflet.js + OpenStreetMap tiles |
| Container | Docker + Docker Compose |
| Deployment | GCP VM + Nginx |
| BigQuery | google-cloud-bigquery Python SDK (for bulk historical pulls) |

---

## Data Source — GDELT

### What GDELT Provides
- **Event Database**: 300+ event categories (protests, diplomacy, conflict, disaster),
  georeferenced to city level, back to 1979, updated every 15 minutes
- **Global Knowledge Graph (GKG)**: People, organizations, locations, themes, tone,
  emotions connected per article
- **DOC 2.0 API**: REST API to search articles by keyword, country, language, date
- **GEO 2.0 API**: Location-based article search
- **Coverage**: 100+ languages, 245 countries, 63M+ events/year

### Access Methods
1. **GDELT DOC 2.0 API** — no key, free, for live keyword/topic queries
2. **GDELT GEO 2.0 API** — no key, free, for location-based queries
3. **Google BigQuery** — 1TB free/month, SQL over full dataset, for bulk ingestion
4. **Raw CSV** — 15-minute files, for Celery-based continuous ingestion

### Known Limitations
- Field accuracy ~55% — always aggregate, never trust individual rows
- Strong bias toward English and Western sources
- Deduplication required — same event appears multiple times across outlets
- Use for trend analysis, not ground truth

---

## Core Features

### 1. Indonesia Global Lens (Homepage / Hero Feature)
The flagship view. How is Indonesia covered by the world's media right now?

**Components:**
- **Sentiment Gauge**: Rolling 7-day average tone score for "Indonesia" coverage
  (scale: -10 very negative → +10 very positive), compared to 30-day average
- **Coverage Volume Chart**: Daily article count mentioning Indonesia over last 90 days
  (line chart, Recharts). Highlight spikes with auto-detected event labels.
- **Source Country Map**: World choropleth — which countries are covering Indonesia most
  this week? (D3.js + Leaflet)
- **Topic Breakdown**: Pie/donut of top themes in Indonesia coverage:
  Economy | Politics | Environment | Disaster | Culture | IKN | Other
- **Language Breakdown**: Bar chart — English / Chinese / Arabic / Malay / Other
- **Top Articles This Week**: List of 10 most-cited articles about Indonesia with
  source domain, tone score, and country of origin

---

### 2. IKN Watch (Featured Deep-Dive Section)
Hyper-focused tracker for "Ibu Kota Nusantara" / "Nusantara" / "IKN" in global media.

**Components:**
- **IKN Sentiment Timeline**: Monthly sentiment from 2022 (when IKN announcements began)
  to present — show the arc of global perception
- **Framing Analysis**: Categorize IKN coverage into frames:
  - Investment & development opportunity
  - Environmental / deforestation concern
  - Political risk / governance
  - Infrastructure progress
  - Indigenous rights
- **Source Country Breakdown**: Who covers IKN — is it mostly Australian media?
  Singaporean? Chinese investment press?
- **Coverage Spike Events**: Annotated timeline showing what caused each media surge
  (groundbreaking ceremony, budget announcements, criticism reports, etc.)
- **Quote Samples**: 5 recent article snippets with links, tone label, source country flag

---

### 3. NarrativeMap — Topic Intelligence
Users search any keyword. The app shows how that topic is spreading globally.

**Input:** Free-text search (e.g., "palm oil", "Prabowo", "ASEAN summit", "Gaza")

**Output:**
- **World Coverage Map**: Choropleth of article volume by source country
- **Sentiment Arc**: Tone over time for this topic (line chart)
- **Language Heatmap**: Which languages are covering it and with what tone?
- **Top Domains**: Most frequent news sources for this topic
- **Volume Timeline**: Daily coverage volume with spike detection
- **Related Topics**: GDELT theme tags co-occurring with this search term
- **Article Samples**: 10 most recent articles with metadata

**Saved Searches:** Users can bookmark topics and get a digest view (future: email alerts)

---

### 4. PulseBoard — Real-Time Global Event Radar
What's surging in the world's media RIGHT NOW, driven by data not editors.

**Components:**
- **Surge Detector**: Algorithm compares last 6-hour coverage volume to 7-day
  rolling baseline per topic. Flags anything at 2x+ as "surging"
- **Live Surge Feed**: Ranked list of top 10 surging topics globally right now,
  with volume delta, sentiment, and geographic origin
- **World Heatmap**: Real-time map showing where news is being generated,
  colored by sentiment (green = positive, red = negative, gray = neutral)
- **Sentiment Extremes**: Most positive story and most negative story trending globally
- **Indonesia Filter**: Toggle to show only stories involving Indonesia
- **Refresh cadence**: Auto-refresh every 15 minutes (matching GDELT update cycle)

---

### 5. Country Compare Mode
Compare media perception of two countries side by side.

**Input:** Country A vs Country B selector

**Output (side by side):**
- Sentiment score this month
- Coverage volume trend (12 months)
- Top themes in coverage
- Source country diversity (who covers them)
- Most negative and most positive recent event

**Suggested comparisons (pre-built):**
- Indonesia vs Malaysia
- Indonesia vs Vietnam
- Indonesia vs Thailand
- Indonesia vs Philippines

---

## Database Models

### RawGDELTEvent
```
id, event_date, event_code, event_description,
actor1_name, actor1_country, actor1_type,
actor2_name, actor2_country, actor2_type,
action_geo_country, action_geo_city,
action_geo_lat, action_geo_lon,
goldstein_scale (float),        # conflict potential -10 to +10
avg_tone (float),               # sentiment
num_mentions (int),             # how many times cited
num_sources (int),              # how many unique sources
num_articles (int),
source_url,
ingested_at
```

### ArticleMention
```
id, gdelt_event FK (nullable),
article_url, article_date,
source_domain, source_country,
language,
tone (float),
themes (ArrayField),            # GDELT GKG theme tags
locations (ArrayField),         # geographic mentions
persons (ArrayField),           # named persons
organizations (ArrayField),
topic_query,                    # which search term surfaced this
ingested_at
```

### TopicSnapshot
```
id, topic_query, snapshot_date (date),
article_count (int),
avg_tone (float),
source_countries (JSONField),   # {country: count}
languages (JSONField),          # {language: count}
top_themes (JSONField),         # [{theme, count}]
top_domains (JSONField),        # [{domain, count}]
surge_score (float)             # deviation from 7-day baseline
```
*Use TimescaleDB hypertable on snapshot_date for fast time-series queries*

### SurgeEvent
```
id, topic_query, detected_at,
baseline_volume (float),
current_volume (float),
surge_ratio (float),
primary_country,
avg_tone,
is_active (bool)
```

### SavedTopic (future: user accounts)
```
id, user FK, topic_query, created_at, last_checked_at
```

---

## GDELT Ingestion Architecture

### Continuous Ingestion (Celery Beat)
```
Every 15 minutes:
  → fetch_gdelt_csv_update()          # download latest 15-min GDELT file
  → filter_relevant_events()          # keep Indonesia-related + high-mention events
  → upsert RawGDELTEvent rows
  → update TopicSnapshot for watched topics
  → run_surge_detection()             # flag 2x+ volume spikes

Daily at 03:00 WIB:
  → sync_topic_snapshots()            # rebuild daily aggregates for all watched topics
  → evaluate_surge_events()           # close resolved surges

Weekly (Sunday 02:00 WIB):
  → bigquery_historical_pull()        # pull last 7 days from BigQuery for gap-fill
```

### Bootstrap (one-time)
```
management command: python manage.py gdelt_bootstrap
  → BigQuery pull: all Indonesia-related events, 2020–present
  → BigQuery pull: all IKN/Nusantara mentions, 2022–present
  → Populate RawGDELTEvent and TopicSnapshot tables
  → Estimated rows: ~500k–2M events
```

### GDELT DOC 2.0 API (for article-level data)
```python
# Used for NarrativeMap searches — not batch ingestion
BASE = "https://api.gdeltproject.org/api/v2/doc/doc"

params = {
    "query": f"{keyword} sourcelang:english",
    "mode": "artlist",
    "maxrecords": 250,
    "format": "json",
    "timespan": "7d",
    "sort": "datedesc"
}
# Returns: list of articles with url, domain, language, seendate, socialimage
```

---

## Surge Detection Algorithm

```python
def calculate_surge_score(topic: str, window_hours: int = 6) -> float:
    """
    Compare recent volume to rolling 7-day baseline.
    surge_score = recent_rate / baseline_rate
    Flag as surge if score >= 2.0
    """
    now = datetime.utcnow()
    recent_count = TopicSnapshot.objects.filter(
        topic_query=topic,
        snapshot_date__gte=now - timedelta(hours=window_hours)
    ).aggregate(total=Sum('article_count'))['total'] or 0

    baseline_count = TopicSnapshot.objects.filter(
        topic_query=topic,
        snapshot_date__gte=now - timedelta(days=7),
        snapshot_date__lt=now - timedelta(hours=window_hours)
    ).aggregate(avg=Avg('article_count'))['avg'] or 1

    # Normalize to same time window
    baseline_rate = baseline_count * (window_hours / (7 * 24))
    surge_score = recent_count / max(baseline_rate, 1)

    return round(surge_score, 2)
```

---

## DRF API Endpoints

```
# Indonesia Lens
GET /api/indonesia/summary/              → sentiment gauge, volume, topic breakdown
GET /api/indonesia/sentiment/history/    → daily sentiment last N days
GET /api/indonesia/sources/              → coverage by source country
GET /api/indonesia/topics/               → theme breakdown

# IKN Watch
GET /api/ikn/summary/                    → IKN-specific metrics
GET /api/ikn/sentiment/history/          → monthly sentiment from 2022
GET /api/ikn/framing/                    → coverage frame breakdown
GET /api/ikn/articles/                   → recent article samples

# NarrativeMap
GET /api/topic/search/?q={keyword}       → full topic intelligence report
GET /api/topic/map/?q={keyword}          → geographic coverage data for map
GET /api/topic/timeline/?q={keyword}     → daily volume + tone time series

# PulseBoard
GET /api/pulse/surges/                   → current top 10 surging topics
GET /api/pulse/heatmap/                  → world heatmap data (country, volume, tone)
GET /api/pulse/extremes/                 → most positive + most negative trending now

# Compare
GET /api/compare/?a={country}&b={country} → side-by-side country metrics
```

---

## Frontend Pages (Next.js App Router)

```
/                          → Home: Indonesia Lens hero + live pulse sidebar
/ikn                       → IKN Watch full page
/pulse                     → PulseBoard: live global radar
/topic                     → NarrativeMap: search interface
/topic/[slug]              → Topic detail page (pre-cached popular topics)
/compare                   → Country compare selector
/compare/[a]-vs-[b]        → Side-by-side comparison
/about                     → What is NusaWatch, what is GDELT, methodology note
```

### Homepage Layout
```
┌─────────────────────────────────────────────┐
│  NUSAWATCH         [Search topic...]   [Pulse ●] │
├─────────────────────────────────────────────┤
│                                             │
│   INDONESIA IN THE WORLD'S EYES             │
│   Sentiment: ████░░░  +2.3  ↑ from last wk  │
│                                             │
│  [Coverage Map]    [Topic Breakdown Donut]  │
│                                             │
│  [Volume Timeline — 90 days]                │
│                                             │
├────────────────────┬────────────────────────┤
│  IKN WATCH         │  PULSE: SURGING NOW    │
│  Sentiment: -0.8   │  1. Gaza ceasefire ↑4x │
│  [mini timeline]   │  2. ASEAN summit ↑2x   │
│  [→ Full IKN view] │  3. Rupiah ↑3x         │
│                    │  [→ Full Pulse view]   │
└────────────────────┴────────────────────────┘
```

---

## Design System — "Signal Dark"

**Philosophy:** Data journalism meets intelligence dashboard. Feels like Reuters meets
a Bloomberg terminal — authoritative, dense, but readable. Not a social app. Not flashy.
Every visual element earns its place by carrying information.

**Color Palette**
```
--void:           #09090B    (page background — near black)
--surface:        #111113    (card background)
--surface-raised: #18181B    (elevated panels)
--border:         #27272A    (dividers)

--signal-blue:    #3B82F6    (primary accent — links, active states, positive data)
--pulse-green:    #22C55E    (positive sentiment, surges up)
--alert-amber:    #F59E0B    (neutral sentiment, warnings)
--danger-red:     #EF4444    (negative sentiment, alerts)
--surge-purple:   #A855F7    (surge events, spike annotations)

--text-primary:   #FAFAFA    (headings, key numbers)
--text-secondary: #A1A1AA    (labels, metadata, timestamps)
--text-muted:     #52525B    (axis labels, helper text)
```

**Typography**
- Display / Big Numbers: `DM Mono` — data feels precise, not decorative
- Headlines / Section titles: `Inter` 600–700
- Body / Labels: `Inter` 400–500
- Tone scores always rendered in DM Mono with color coding

**Signature Element:**
Sentiment scores displayed as a horizontal spectrum bar — a single glowing dot
slides left (red, negative) or right (green, positive) on a gradient track,
like a signal meter. Used consistently across all topic cards.

**Map Style:** Dark tile (CartoDB Dark Matter via Leaflet), countries colored by
coverage intensity using a blue → white → red diverging scale (volume, not sentiment).

---

## Phase Plan

### Phase 1 — Foundation + Indonesia Lens (Week 1–3)
- [ ] Django project scaffold with TimescaleDB
- [ ] All models + migrations
- [ ] GDELT bootstrap management command (BigQuery pull, Indonesia 2020–present)
- [ ] Celery 15-minute ingestion task
- [ ] Indonesia Lens DRF endpoints
- [ ] Next.js homepage with sentiment gauge, volume chart, source map, topic donut
- [ ] Docker Compose working end-to-end

### Phase 2 — IKN Watch + NarrativeMap (Week 4–5)
- [ ] IKN-specific data pipeline (filtered ingestion for IKN terms)
- [ ] Framing classifier (keyword-based, upgrade to ML later)
- [ ] IKN Watch page: timeline, framing breakdown, article samples
- [ ] NarrativeMap search endpoint + frontend
- [ ] Topic detail page with map + timeline + source breakdown

### Phase 3 — PulseBoard (Week 6–7)
- [ ] Surge detection algorithm + SurgeEvent model
- [ ] Real-time surge feed endpoint
- [ ] World heatmap (D3.js choropleth with Leaflet base)
- [ ] PulseBoard page with auto-refresh every 15 minutes
- [ ] Indonesia filter toggle

### Phase 4 — Compare + Polish (Week 8–9)
- [ ] Country compare endpoint
- [ ] Compare page UI (side-by-side panels)
- [ ] Pre-built Indonesia vs ASEAN neighbors comparisons
- [ ] SEO: sitemap, meta per topic/country page
- [ ] About page with GDELT methodology disclaimer
- [ ] Mobile responsive polish

### Phase 5 — Intelligence Layer (Future)
- [ ] ML-based framing classifier (replace keyword rules)
- [ ] Named entity extraction per article (persons, organizations)
- [ ] Email digest for saved topics
- [ ] Embeddable widget (e.g., OIKN can embed IKN sentiment on their portal)
- [ ] Bahasa Indonesia i18n

---

## Data Quality & Disclaimer

GDELT field accuracy is approximately 55%. NusaWatch is a **trend intelligence tool**,
not a fact database. All displayed metrics are aggregates across thousands of
data points — individual values should not be cited as ground truth.

Every page must display: *"Data sourced from GDELT Project. Aggregated signals only —
not a substitute for primary source verification."*

---

## Out of Scope (v1)
- User accounts / authentication
- Push notifications / email alerts
- Paywall or premium tier
- Non-English article content display
- Social sharing of specific articles (link to source only)
- Bahasa Indonesia UI
