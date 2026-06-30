"""15-minute GDELT 2.0 CSV ingestion + topic snapshot aggregation.

All tasks here are idempotent (upsert on natural key) and logged.
"""
from __future__ import annotations

import io
import logging
import time
import zipfile
from collections import Counter, defaultdict
from datetime import date, datetime, timezone

import requests
from celery import shared_task
from django.db import transaction

from apps.events.models import RawGDELTEvent
from apps.ingestion.parsers import WATCHED_TOPICS, matched_topics, parse_csv_text

logger = logging.getLogger("apps.ingestion")

MASTERLIST_LATEST = "http://data.gdeltproject.org/gdeltv2/lastupdate.txt"
HTTP_TIMEOUT = 60


def get_latest_gdelt_csv_url() -> str:
    """Return the URL of the most recent 15-minute Event export zip.

    ``lastupdate.txt`` has three lines (export, mentions, gkg); the export line
    is first. Each line: ``<size> <md5> <url>``.
    """
    resp = requests.get(MASTERLIST_LATEST, timeout=HTTP_TIMEOUT)
    resp.raise_for_status()
    for line in resp.text.splitlines():
        parts = line.split()
        if len(parts) == 3 and parts[2].endswith(".export.CSV.zip"):
            return parts[2]
    raise ValueError("No export CSV url found in lastupdate.txt")


def download_and_parse_csv(url: str) -> list[dict]:
    """Download a GDELT export zip and return parsed, filtered event dicts."""
    resp = requests.get(url, timeout=HTTP_TIMEOUT)
    resp.raise_for_status()
    with zipfile.ZipFile(io.BytesIO(resp.content)) as zf:
        name = zf.namelist()[0]
        raw = zf.read(name).decode("utf-8", errors="replace")
    return parse_csv_text(raw)


def upsert_events(rows: list[dict]) -> tuple[int, int]:
    """Idempotently upsert RawGDELTEvent rows. Returns (created, updated)."""
    created = updated = 0
    for row in rows:
        _, was_created = RawGDELTEvent.objects.update_or_create(
            gdelt_event_id=row["gdelt_event_id"],
            defaults=row,
        )
        if was_created:
            created += 1
        else:
            updated += 1
    return created, updated


@shared_task(bind=True, max_retries=3, default_retry_delay=30)
def ingest_gdelt_15min(self):
    """Download and process the latest 15-minute GDELT 2.0 update."""
    start = time.monotonic()
    try:
        url = get_latest_gdelt_csv_url()
        rows = download_and_parse_csv(url)
        created, updated = upsert_events(rows)
        duration_ms = int((time.monotonic() - start) * 1000)
        logger.info(
            "[GDELT 15min] created=%s, updated=%s, skipped=%s, duration=%sms",
            created, updated, 0, duration_ms,
        )
        # Rebuild snapshots for today, then run surge detection (chained).
        rebuild_topic_snapshots.delay(target_date=date.today().isoformat())
        return {"created": created, "updated": updated, "url": url}
    except Exception as exc:  # noqa: BLE001 — retry on any transient failure
        logger.warning("[GDELT 15min] failed: %s — retrying", exc)
        raise self.retry(exc=exc)


def _aggregate_snapshot(topic: str, events: list[RawGDELTEvent]) -> dict:
    """Compute the JSON aggregate payload for one topic's events."""
    tones = [e.avg_tone for e in events if e.avg_tone is not None]
    countries = Counter(e.action_geo_country for e in events if e.action_geo_country)
    domains = Counter()
    for e in events:
        if e.source_url:
            domain = e.source_url.split("/")[2] if "://" in e.source_url else ""
            if domain:
                domains[domain] += 1

    return {
        "article_count": sum(e.num_articles or 1 for e in events),
        "avg_tone": round(sum(tones) / len(tones), 2) if tones else None,
        "source_countries": dict(countries.most_common(50)),
        "languages": {},  # filled from ArticleMention/DOC data when available
        "top_themes": [],
        "top_domains": [{"domain": d, "count": c} for d, c in domains.most_common(10)],
    }


def _article_breakdown(topic: str, day: date) -> dict:
    """Language + theme breakdown for a topic/day from ArticleMention (DOC API).

    The Event CSV carries no language or GKG theme data, so the language
    breakdown and richer themes come from article-level mentions when present.
    Returns {} keys when no mentions exist, leaving the CSV-derived payload as-is.
    """
    from apps.events.models import ArticleMention

    mentions = ArticleMention.objects.filter(
        topic_query=topic,
        article_date__date=day,
    )
    languages = Counter()
    themes = Counter()
    for lang, theme_list in mentions.values_list("language", "themes"):
        if lang:
            languages[lang] += 1
        for theme in theme_list or []:
            themes[theme] += 1

    out = {}
    if languages:
        out["languages"] = dict(languages.most_common(20))
    if themes:
        out["top_themes"] = [
            {"theme": t, "count": c} for t, c in themes.most_common(10)
        ]
    return out


@shared_task
def rebuild_topic_snapshots(target_date: str | None = None):
    """Aggregate TopicSnapshot rows from RawGDELTEvent for one day.

    Buckets each event under every watched topic it matches, then upserts one
    TopicSnapshot per (topic, day). Triggers surge detection on completion.
    """
    from apps.snapshots.models import TopicSnapshot

    day = date.fromisoformat(target_date) if target_date else date.today()
    snapshot_dt = datetime(day.year, day.month, day.day, tzinfo=timezone.utc)

    day_events = RawGDELTEvent.objects.filter(event_date=day)
    buckets: dict[str, list[RawGDELTEvent]] = defaultdict(list)
    for event in day_events.iterator():
        for topic in matched_topics(
            {
                "source_url": event.source_url,
                "actor1_name": event.actor1_name,
                "actor2_name": event.actor2_name,
                "action_geo_country": event.action_geo_country,
                "actor1_country": event.actor1_country,
                "actor2_country": event.actor2_country,
            }
        ):
            buckets[topic].append(event)

    written = 0
    for topic in WATCHED_TOPICS:
        events = buckets.get(topic, [])
        if not events:
            continue
        payload = _aggregate_snapshot(topic, events)
        # Merge article-level language/theme data from DOC API mentions.
        payload.update(_article_breakdown(topic, day))
        with transaction.atomic():
            TopicSnapshot.objects.update_or_create(
                topic_query=topic,
                snapshot_date=snapshot_dt,
                defaults=payload,
            )
        written += 1

    logger.info("[snapshots] rebuilt topic=%s day=%s", written, day.isoformat())

    # Surge detection runs after every ingestion (key decision).
    from apps.analytics.tasks import run_surge_detection

    run_surge_detection.delay()
    return {"topics_written": written, "day": day.isoformat()}


@shared_task
def sync_topic_snapshots(days: int = 7):
    """Daily rebuild of recent daily aggregates for all watched topics."""
    from datetime import timedelta

    today = date.today()
    for offset in range(days):
        rebuild_topic_snapshots((today - timedelta(days=offset)).isoformat())
    logger.info("[snapshots] daily sync complete days=%s", days)
    return {"days_synced": days}
