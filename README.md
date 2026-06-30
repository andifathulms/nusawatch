# NusaWatch

> **NusaWatch** (Indonesian: *spotlight*) — a global media intelligence platform that tracks
> how the world's news media covers countries, topics, and events in real time.
> Powered by [GDELT](https://www.gdeltproject.org/).

NusaWatch is **not** a news aggregator. It analyzes *patterns* in news coverage:
volume, sentiment, geography, language, and topic framing. The initial focus is
Indonesia and IKN/Nusantara, but the architecture supports any country or topic.

> Data sourced from GDELT Project. Aggregated signals only — not a substitute for
> primary source verification.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Django 5 + Django REST Framework |
| Task Queue | Celery + Redis |
| Database | PostgreSQL 16 + TimescaleDB |
| Frontend | Next.js 14 (App Router) + TypeScript |
| Styling | Tailwind CSS (Signal Dark design system) |
| Charts | Recharts + D3.js |
| Maps | Leaflet + CartoDB Dark Matter tiles |
| Container | Docker + Docker Compose |

## Repository Layout

```
nusawatch/
├── backend/        # Django + DRF + Celery
│   ├── config/     # settings, celery, urls
│   └── apps/       # ingestion, events, snapshots, analytics, api
├── frontend/       # Next.js 14 App Router
├── nginx/          # reverse proxy config
└── docker-compose.yml
```

## Quick Start

```bash
cp .env.example .env          # adjust if needed (see ports below)
docker compose build          # build backend + frontend images
docker compose up -d db redis
docker compose run --rm backend python manage.py migrate   # applies schema + TimescaleDB hypertable
docker compose up -d                                        # start everything
```

### Published host ports

Host ports are remapped off common defaults to avoid collisions. Internal
container ports are unchanged (backend 8000, frontend 3000, db 5432, redis 6379).

| Service  | URL / port |
|----------|------------|
| Frontend | http://localhost:3002 |
| Backend API | http://localhost:8003/api/ |
| Django admin | http://localhost:8003/admin/ |
| Postgres (TimescaleDB) | localhost:5434 |
| Redis | localhost:6381 |

> Server components fetch the backend over the Docker network
> (`INTERNAL_API_URL=http://backend:8000`); the browser uses the published port
> (`NEXT_PUBLIC_API_URL=http://localhost:8003`). Both are set in `.env`.

### Ingesting data

The Celery beat scheduler runs the 15-minute GDELT ingestion automatically once
the stack is up. To pull data immediately:

```bash
# Trigger one live 15-minute ingestion (async, via the worker)
docker compose exec backend python -c "import django,os;os.environ.setdefault('DJANGO_SETTINGS_MODULE','config.settings.local');django.setup();from apps.ingestion.tasks.gdelt_csv import ingest_gdelt_15min;print(ingest_gdelt_15min.delay().id)"

# Verify BigQuery credentials (no query run)
docker compose exec backend python manage.py gdelt_bootstrap --check

# One-time historical bootstrap from BigQuery (requires GCP creds in secrets/)
docker compose exec backend python manage.py gdelt_bootstrap
```

### Instant demo data (no BigQuery needed)

Live GDELT 15-minute files contain few Indonesia-specific events per window, and
surge detection needs a 7-day baseline before it flags anything. To populate
realistic history immediately — timelines, source maps, comparisons, and active
surges:

```bash
docker compose exec backend python manage.py gdelt_synthetic_backfill --days 90
docker compose exec backend python manage.py gdelt_synthetic_backfill --clear   # remove it
```

Synthetic events use a reserved id range (`>= 9_000_000_000`), so `--clear`
removes only synthetic rows and never touches real ingested data.

## Production deployment

`docker-compose.prod.yml` runs the stack behind nginx with gunicorn and a
production Next.js build:

```bash
cp .env.prod.example .env.prod        # set SECRET_KEY, POSTGRES_PASSWORD, hosts
docker compose --env-file .env.prod -f docker-compose.prod.yml up -d --build
```

- nginx publishes port **8090** (host 80 is taken locally by OrbStack) and routes
  `/api` + `/admin` to gunicorn, `/static` to the collected static volume, and
  everything else to the Next.js server.
- The backend container runs `migrate` + `collectstatic` before booting gunicorn.
- `NEXT_PUBLIC_API_URL` is baked into the client bundle at build time (browser
  URL); server components use `INTERNAL_API_URL=http://backend:8000`.

> `--env-file .env.prod` is required: Compose reads it for `${VAR}` substitution
> (e.g. `POSTGRES_PASSWORD`), which `env_file:` alone does not provide.

Over plain HTTP the admin login POST will fail because production cookies are
`Secure` — put it behind TLS (the PRD targets a GCP VM + nginx with HTTPS).

## Running tests

```bash
docker compose exec backend python manage.py test apps
```

Covers the GDELT parser (column positions + relevance filter — the regressions
that previously corrupted ingested data), the framing classifier, surge
detection, read selectors, and all API endpoints (DOC API mocked, no network).

## Documentation

- [PRD.md](PRD.md) — product requirements
- [CLAUDE.md](CLAUDE.md) — build conventions & architecture decisions
