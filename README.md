# Sorot

> **Sorot** (Indonesian: *spotlight*) — a global media intelligence platform that tracks
> how the world's news media covers countries, topics, and events in real time.
> Powered by [GDELT](https://www.gdeltproject.org/).

Sorot is **not** a news aggregator. It analyzes *patterns* in news coverage:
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
sorot/
├── backend/        # Django + DRF + Celery
│   ├── config/     # settings, celery, urls
│   └── apps/       # ingestion, events, snapshots, analytics, api
├── frontend/       # Next.js 14 App Router
├── nginx/          # reverse proxy config
└── docker-compose.yml
```

## Quick Start

```bash
cp .env.example .env          # fill in secrets
docker compose up --build     # starts db, redis, backend, celery, frontend
```

- Backend API: http://localhost:8000/api/
- Django admin: http://localhost:8000/admin/
- Frontend: http://localhost:3000

### Bootstrap historical data

```bash
docker compose exec backend python manage.py gdelt_bootstrap
```

## Documentation

- [PRD.md](PRD.md) — product requirements
- [CLAUDE.md](CLAUDE.md) — build conventions & architecture decisions
