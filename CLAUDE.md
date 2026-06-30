# CLAUDE.md — NusaWatch

## What You Are Building

NusaWatch is a global media intelligence platform powered by GDELT data. It tracks how
the world's news media covers countries (primarily Indonesia), topics, and events
in real time. It is NOT a news aggregator — it analyzes *patterns* in news coverage:
volume, sentiment, geography, language, and topic framing.

Read PRD.md first. This file contains build conventions, architecture decisions,
and the exact build order. Follow it precisely.

---

## Repository Structure

```
nusawatch/
├── backend/
│   ├── config/
│   │   ├── settings/
│   │   │   ├── base.py
│   │   │   ├── local.py
│   │   │   └── production.py
│   │   ├── celery.py
│   │   └── urls.py
│   ├── apps/
│   │   ├── ingestion/          # All GDELT fetch + parse + store tasks
│   │   │   ├── tasks/
│   │   │   │   ├── gdelt_csv.py       # 15-min CSV ingestion
│   │   │   │   ├── gdelt_doc_api.py   # DOC 2.0 API queries
│   │   │   │   └── bigquery.py        # Historical bulk pulls
│   │   │   ├── parsers.py             # GDELT CSV → model dict
│   │   │   └── management/
│   │   │       └── commands/
│   │   │           └── gdelt_bootstrap.py
│   │   ├── events/             # RawGDELTEvent, ArticleMention models
│   │   ├── snapshots/          # TopicSnapshot, SurgeEvent models
│   │   ├── analytics/          # Surge detection, framing classifier
│   │   └── api/                # All DRF viewsets and serializers
│   ├── manage.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── app/                # Next.js App Router pages
│   │   ├── components/
│   │   │   ├── indonesia/      # IndonesiaLens, SentimentGauge, SourceMap
│   │   │   ├── ikn/            # IKNWatch, FramingBreakdown, IKNTimeline
│   │   │   ├── pulse/          # PulseBoard, SurgeFeed, WorldHeatmap
│   │   │   ├── topic/          # NarrativeMap, TopicSearch, TopicDetail
│   │   │   ├── compare/        # CountryCompare, SideBySide
│   │   │   └── ui/             # SentimentBar, ToneScore, LiveBadge, StatCard
│   │   ├── lib/
│   │   │   ├── api.ts          # All backend API calls
│   │   │   ├── gdelt.ts        # GDELT DOC API direct calls (client-side)
│   │   │   └── utils.ts
│   │   └── styles/
│   │       └── tokens.css      # CSS custom properties (Signal Dark system)
│   └── package.json
├── docker-compose.yml
├── docker-compose.prod.yml
└── nginx/
    └── nusawatch.conf
```

---

## Environment Variables

```env
# Django
SECRET_KEY=
DEBUG=False
ALLOWED_HOSTS=

# Database
DATABASE_URL=postgresql://sorot:password@db:5432/sorot

# Redis
REDIS_URL=redis://redis:6379/0

# Google BigQuery (for historical pulls)
GOOGLE_APPLICATION_CREDENTIALS=/app/secrets/gcp-sa.json
BIGQUERY_PROJECT_ID=

# GDELT has no API key — all endpoints are open
# No key needed for DOC 2.0 API or CSV downloads

# Frontend
NEXT_PUBLIC_API_URL=http://localhost:8000
```

---

## Django Conventions

- Django 5 + DRF 3.15+
- Split settings: `base.py`, `local.py`, `production.py`
- All apps under `backend/apps/`
- TimescaleDB hypertable for `TopicSnapshot` on `snapshot_date` column

### Base Model
```python
class BaseModel(models.Model):
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True
```
All models inherit from `BaseModel`.

### TimescaleDB setup
```python
# In migration for TopicSnapshot:
from django.db import migrations

class Migration(migrations.Migration):
    operations = [
        migrations.RunSQL(
            "SELECT create_hypertable('snapshots_topicsnapshot', 'snapshot_date', if_not_exists => TRUE);",
            reverse_sql="SELECT 1;"
        )
    ]
```

---

## GDELT Data Conventions

### GDELT CSV Format (15-minute files)
GDELT 2.0 Event files are tab-separated, no header row.
Column positions defined in GDELT 2.0 codebook.
Key columns by position:
```
0:  GLOBALEVENTID
1:  SQLDATE (YYYYMMDD)
26: Actor1CountryCode
35: Actor2CountryCode
53: ActionGeo_CountryCode
57: ActionGeo_Lat
58: ActionGeo_Long
30: EventCode (CAMEO code)
34: GoldsteinScale
35: NumMentions
36: NumSources
37: NumArticles
53: AvgTone
57: SOURCEURL
```

Use the `gdelt2` Python package or parse manually with `pandas`.

### DOC 2.0 API Response Shape
```python
# GET https://api.gdeltproject.org/api/v2/doc/doc?query=...&mode=artlist&format=json
{
    "articles": [
        {
            "url": "https://...",
            "url_mobile": "...",
            "title": "...",
            "seendate": "20240315T143000Z",
            "socialimage": "...",
            "domain": "reuters.com",
            "language": "English",
            "sourcecountry": "United States"
        }
    ]
}
# Note: DOC API does NOT return tone scores — tone comes from Event/GKG tables
```

### Tone Score Interpretation
```
+5 to +10  → Very positive coverage
+1 to +5   → Mildly positive
-1 to +1   → Neutral
-5 to -1   → Mildly negative
-10 to -5  → Very negative coverage
```
Always display tone with one decimal place and color coding per design system.

---

## Ingestion Task Conventions

All tasks in `apps/ingestion/tasks/` must be:

**Idempotent**: Use `update_or_create` or `get_or_create` with natural keys.
For `RawGDELTEvent` use `gdelt_event_id` (GLOBALEVENTID) as the unique key.

**Logged**: Every task logs:
```python
logger.info(f"[GDELT CSV] ingested={created}, updated={updated}, skipped={skipped}, duration={duration_ms}ms")
```

**Filtered on ingest**: Do not store all GDELT events — only:
- Events where `ActionGeo_CountryCode = 'ID'` (Indonesia)
- Events where `Actor1CountryCode = 'ID'` OR `Actor2CountryCode = 'ID'`
- Events with `NumMentions >= 3` (filter noise)
- Additionally: all events matching watched topic keywords (regardless of country)

```python
# apps/ingestion/tasks/gdelt_csv.py

WATCHED_TOPICS = [
    "indonesia", "nusantara", "ibu kota nusantara", "ikn",
    "jakarta", "prabowo", "jokowi", "bali", "papua",
    "palm oil", "rupiah", "asean"
]

@shared_task(bind=True, max_retries=3, default_retry_delay=30)
def ingest_gdelt_15min(self):
    """Download and process the latest 15-minute GDELT 2.0 update."""
    try:
        url = get_latest_gdelt_csv_url()  # parse gdelt2.masterfilelist.txt
        df = download_and_parse_csv(url)
        df_filtered = filter_relevant_rows(df)
        created, updated = upsert_events(df_filtered)
        logger.info(f"[GDELT 15min] created={created}, updated={updated}")
        # After ingestion, rebuild snapshots for affected topics
        rebuild_topic_snapshots.delay(date=date.today())
    except Exception as exc:
        raise self.retry(exc=exc)
```

---

## Analytics Conventions

### Surge Detection
Lives in `apps/analytics/surge.py`. Never call inline — always via Celery task.

```python
SURGE_THRESHOLD = 2.0       # 2x baseline = surge
SURGE_WINDOW_HOURS = 6      # compare last 6h to 7-day baseline
MIN_BASELINE_ARTICLES = 5   # don't surge on near-zero baselines
```

### Framing Classifier (Phase 2)
Keyword-based in v1. Lives in `apps/analytics/framing.py`.

```python
FRAMES = {
    "investment":    ["invest", "project", "billion", "infrastructure", "development", "contract"],
    "environment":   ["deforestation", "forest", "carbon", "emission", "wildlife", "biodiversity"],
    "political":     ["government", "policy", "opposition", "president", "parliament", "corruption"],
    "disaster":      ["flood", "earthquake", "eruption", "tsunami", "disaster", "relief"],
    "indigenous":    ["indigenous", "tribal", "community", "displacement", "rights"],
    "progress":      ["complete", "launch", "open", "milestone", "construction", "ready"],
}

def classify_frame(text: str) -> str:
    """Return dominant frame for article text. Returns 'other' if no match."""
    scores = {frame: 0 for frame in FRAMES}
    text_lower = text.lower()
    for frame, keywords in FRAMES.items():
        scores[frame] = sum(1 for kw in keywords if kw in text_lower)
    top = max(scores, key=scores.get)
    return top if scores[top] > 0 else "other"
```

---

## DRF API Conventions

- All list endpoints: `PageNumberPagination`, page_size=20
- All responses: `{count, next, previous, results}` for lists
- All time-series endpoints accept `?days=30` (default) or `?start=&end=` params
- Country codes: ISO 3166-1 alpha-2 (e.g., `ID`, `US`, `AU`)
- Tone scores: float, 2 decimal places
- No authentication required (all public read-only)

### URL patterns
```python
# config/urls.py
urlpatterns = [
    path("api/indonesia/", include("apps.api.indonesia_urls")),
    path("api/ikn/", include("apps.api.ikn_urls")),
    path("api/pulse/", include("apps.api.pulse_urls")),
    path("api/topic/", include("apps.api.topic_urls")),
    path("api/compare/", include("apps.api.compare_urls")),
    path("admin/", admin.site.urls),
]
```

---

## Frontend Conventions

- Next.js 14 App Router, TypeScript
- Server components for data fetching by default; `use client` only for interactive/chart components
- All API calls via `src/lib/api.ts` — never fetch inline in components
- CSS custom properties in `src/styles/tokens.css` — never hardcode hex in components
- Tailwind config extended with NusaWatch palette tokens

### Tone Score Component (universal UI element)
```tsx
// components/ui/ToneScore.tsx
// Always use this — never render tone as plain number

type ToneScoreProps = { value: number; showBar?: boolean }

const getToneColor = (v: number) => {
  if (v >= 3) return 'text-pulse-green'
  if (v >= 0) return 'text-alert-amber'
  if (v >= -3) return 'text-orange-400'
  return 'text-danger-red'
}
```

### SentimentBar (signature component)
```tsx
// components/ui/SentimentBar.tsx
// The glowing dot on a gradient track — use on all topic/country cards
// dot position: ((value + 10) / 20) * 100  → percentage left
// dot color: matches getToneColor()
// track: linear-gradient(to right, #EF4444, #F59E0B, #22C55E)
```

### Map Component
- Use `react-leaflet` with CartoDB Dark Matter tiles
- Choropleth data: GeoJSON world boundaries (Natural Earth 110m)
- Color scale: `d3.scaleSequential(d3.interpolateBlues)` for volume maps
- Sentiment maps: diverging red→gray→green scale

### Auto-refresh Pattern (PulseBoard)
```tsx
// Only on PulseBoard — 15-minute refresh matching GDELT cycle
useEffect(() => {
  const interval = setInterval(() => {
    router.refresh()  // Next.js App Router server revalidation
  }, 15 * 60 * 1000)
  return () => clearInterval(interval)
}, [])
```

### Component Naming
```
components/
├── indonesia/
│   ├── IndonesiaLens.tsx      # main hero section
│   ├── SentimentGauge.tsx     # big tone score display
│   ├── CoverageVolumeChart.tsx # 90-day line chart
│   ├── SourceCountryMap.tsx   # choropleth who covers Indonesia
│   └── TopicDonut.tsx         # theme breakdown donut
├── ikn/
│   ├── IKNWatch.tsx
│   ├── IKNTimeline.tsx        # monthly sentiment from 2022
│   ├── FramingBreakdown.tsx   # investment/environment/etc bars
│   └── ArticleSamples.tsx     # list of recent IKN articles
├── pulse/
│   ├── PulseBoard.tsx
│   ├── SurgeFeed.tsx          # ranked list of surging topics
│   └── WorldHeatmap.tsx       # D3 choropleth, real-time
├── topic/
│   ├── TopicSearch.tsx        # search input + results
│   ├── TopicDetail.tsx        # full topic intelligence view
│   ├── TopicMap.tsx           # geographic coverage map
│   └── TopicTimeline.tsx      # volume + tone over time
├── compare/
│   ├── CountryCompare.tsx     # selector UI
│   └── ComparePanel.tsx       # single country panel (used x2)
└── ui/
    ├── ToneScore.tsx           # color-coded tone number
    ├── SentimentBar.tsx        # signature glowing dot component
    ├── StatCard.tsx            # metric card (label + value + delta)
    ├── LiveBadge.tsx           # pulsing dot + "LIVE" / "15m ago"
    ├── SurgeBadge.tsx          # "↑ 3.2x" surge indicator
    └── CountryFlag.tsx         # emoji or SVG flag by ISO code
```

---

## BigQuery Bootstrap Command

```python
# management/commands/gdelt_bootstrap.py

BOOTSTRAP_QUERIES = {
    "indonesia_events": """
        SELECT *
        FROM `gdelt-bq.gdeltv2.events`
        WHERE (Actor1CountryCode = 'ID'
            OR Actor2CountryCode = 'ID'
            OR ActionGeo_CountryCode = 'ID')
          AND NumMentions >= 3
          AND SQLDATE >= 20200101
        ORDER BY SQLDATE DESC
        LIMIT 2000000
    """,
    "ikn_mentions": """
        SELECT *
        FROM `gdelt-bq.gdeltv2.gkg`
        WHERE (LOWER(Themes) LIKE '%nusantara%'
            OR LOWER(Locations) LIKE '%nusantara%'
            OR LOWER(V2Themes) LIKE '%ibu kota%')
          AND DATE >= '2022-01-01'
        ORDER BY DATE DESC
        LIMIT 500000
    """
}

class Command(BaseCommand):
    help = 'Bootstrap NusaWatch database with historical GDELT data via BigQuery'

    def handle(self, *args, **options):
        client = bigquery.Client()
        for name, query in BOOTSTRAP_QUERIES.items():
            self.stdout.write(f"Running query: {name}")
            df = client.query(query).to_dataframe()
            self.stdout.write(f"  Rows fetched: {len(df)}")
            upsert_to_db(name, df)
            self.stdout.write(f"  Done: {name}")
```

---

## Docker Compose (Local)

```yaml
services:
  db:
    image: timescale/timescaledb:latest-pg16
    environment:
      POSTGRES_DB: sorot
      POSTGRES_USER: sorot
      POSTGRES_PASSWORD: password
    volumes:
      - pgdata:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine

  backend:
    build: ./backend
    command: python manage.py runserver 0.0.0.0:8000
    volumes:
      - ./backend:/app
      - ./secrets:/app/secrets   # GCP service account JSON
    env_file: .env
    depends_on: [db, redis]
    ports: ["8000:8000"]

  celery:
    build: ./backend
    command: celery -A config worker -l info -c 4
    volumes:
      - ./backend:/app
      - ./secrets:/app/secrets
    env_file: .env
    depends_on: [db, redis]

  celery-beat:
    build: ./backend
    command: celery -A config beat -l info --scheduler django_celery_beat.schedulers:DatabaseScheduler
    env_file: .env
    depends_on: [db, redis]

  frontend:
    build: ./frontend
    command: npm run dev
    volumes:
      - ./frontend:/app
    env_file: .env
    ports: ["3000:3000"]

volumes:
  pgdata:
```

---

## Build Order

Follow strictly. Do not skip or reorder steps.

### Step 1 — Django + Models
1. Scaffold Django with split settings
2. Install TimescaleDB extension: `CREATE EXTENSION IF NOT EXISTS timescaledb;`
3. Create all four apps: `ingestion`, `events`, `snapshots`, `analytics`, `api`
4. Write all models with BaseModel inheritance
5. Create migrations + TimescaleDB hypertable migration for TopicSnapshot
6. Register all models in admin with list_display and search_fields
7. Verify: `python manage.py migrate` and admin loads cleanly

### Step 2 — BigQuery Bootstrap
1. Set up GCP service account with BigQuery read access
2. Install `google-cloud-bigquery` and `db-dtypes`
3. Write `gdelt_bootstrap` management command
4. Run bootstrap for Indonesia events (2020–present) and IKN (2022–present)
5. Verify: `RawGDELTEvent.objects.count()` returns > 100k rows

### Step 3 — 15-Minute Ingestion Pipeline
1. Write `gdelt_csv.py` task: fetch latest GDELT 2.0 masterlist → download CSV → parse → filter → upsert
2. Write `rebuild_topic_snapshots` task: aggregate TopicSnapshot rows from RawGDELTEvent
3. Configure Celery beat: 15-min ingestion + daily snapshot rebuild
4. Test: run task manually, confirm new rows appear

### Step 4 — Surge Detection
1. Implement `calculate_surge_score()` in `analytics/surge.py`
2. Write `run_surge_detection` Celery task (runs after each 15-min ingestion)
3. Write `SurgeEvent` creation logic
4. Test: inject artificial volume spike, confirm SurgeEvent created

### Step 5 — DRF Endpoints
1. Build Indonesia Lens endpoints (summary, sentiment history, sources, topics)
2. Build IKN Watch endpoints (summary, sentiment history, framing)
3. Build PulseBoard endpoints (surges, heatmap, extremes)
4. Build NarrativeMap endpoint (topic search → DOC 2.0 API proxy + local data)
5. Build Compare endpoint
6. Test all with DRF browsable API

### Step 6 — Next.js Frontend
1. Setup Tailwind + tokens.css with Signal Dark palette
2. Build UI primitives bottom-up: ToneScore → SentimentBar → StatCard → LiveBadge → SurgeBadge
3. Build Indonesia Lens section: SentimentGauge → CoverageVolumeChart → SourceCountryMap → TopicDonut
4. Assemble homepage layout
5. Build IKN Watch page
6. Build PulseBoard page (with 15-min auto-refresh)
7. Build NarrativeMap search + topic detail
8. Build Compare page

---

## Key Decisions (Do Not Change)

- **TimescaleDB is required** for TopicSnapshot — do not use plain PostgreSQL table without hypertable
- **Filter on ingest**, not on query — only store relevant GDELT rows, not the full firehose
- **DOC 2.0 API is proxied through backend** — never call it directly from frontend (CORS issues + rate control)
- **Surge detection runs after every ingestion** — not on a separate schedule
- **Framing is keyword-based in v1** — do not build ML classifier until Phase 5
- **No user auth in v1** — all read-only public
- **CartoDB Dark Matter tiles only** — do not use Google Maps or Mapbox (cost)
- **Tone is always float, always color-coded** — never display as plain black text

---

## Data Quality Rules

Always follow these when displaying GDELT data:

1. **Never show a single event as fact** — always aggregate minimum 10 articles before surfacing a metric
2. **Disclaimer on every page** — "Data from GDELT Project. Trend signals only, not verified facts."
3. **Round tone scores to 1 decimal** — `+2.3`, not `+2.3471`
4. **Suppress surges below MIN_BASELINE_ARTICLES** — don't surge on topics with < 5 articles baseline
5. **Label all time-series with timezone** — "WIB (UTC+7)" on all chart axes

---

## Definition of Done (Phase 1–3)

- [ ] `python manage.py gdelt_bootstrap` populates > 100k Indonesia events
- [ ] Celery 15-min task runs without error on a real GDELT file
- [ ] `/api/indonesia/summary/` returns sentiment score + article count
- [ ] `/api/indonesia/sentiment/history/?days=90` returns 90 daily data points
- [ ] `/api/pulse/surges/` returns at least 1 result when run on a live day
- [ ] Homepage renders with real data: sentiment gauge, volume chart, source map
- [ ] IKN Watch page renders with real 2022–present timeline
- [ ] PulseBoard auto-refreshes every 15 minutes
- [ ] NarrativeMap search for "palm oil" returns map + timeline + articles
- [ ] `docker-compose up` works from fresh clone with no manual steps
