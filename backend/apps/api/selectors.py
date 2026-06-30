"""Read-side query helpers shared across API views.

All metrics aggregate many rows — never a single event (data-quality rule).
Tone is rounded to 1 decimal for display per the data-quality rules.
"""
from __future__ import annotations

from collections import Counter
from datetime import date, datetime, timedelta, timezone

from django.db.models import Avg, Count, Sum

from apps.events.models import RawGDELTEvent
from apps.snapshots.models import TopicSnapshot

# Minimum rows before a metric is surfaced as a fact.
MIN_AGGREGATE_ROWS = 10
INDONESIA = "ID"


def _round_tone(value):
    return round(value, 1) if value is not None else None


def indonesia_event_qs():
    """All events involving Indonesia (geo or either actor)."""
    from django.db.models import Q

    return RawGDELTEvent.objects.filter(
        Q(action_geo_country=INDONESIA)
        | Q(actor1_country=INDONESIA)
        | Q(actor2_country=INDONESIA)
    )


def sentiment_history(topic: str, days: int = 90) -> list[dict]:
    """Daily article_count + avg_tone for a watched topic over N days."""
    since = datetime.now(timezone.utc) - timedelta(days=days)
    rows = (
        TopicSnapshot.objects.filter(topic_query=topic, snapshot_date__gte=since)
        .order_by("snapshot_date")
        .values("snapshot_date", "article_count", "avg_tone")
    )
    return [
        {
            "date": r["snapshot_date"].date()
            if hasattr(r["snapshot_date"], "date")
            else r["snapshot_date"],
            "article_count": r["article_count"],
            "avg_tone": _round_tone(r["avg_tone"]),
        }
        for r in rows
    ]


def latest_snapshot(topic: str) -> TopicSnapshot | None:
    return (
        TopicSnapshot.objects.filter(topic_query=topic)
        .order_by("-snapshot_date")
        .first()
    )


def rolling_tone(topic: str, days: int) -> float | None:
    since = datetime.now(timezone.utc) - timedelta(days=days)
    avg = (
        TopicSnapshot.objects.filter(topic_query=topic, snapshot_date__gte=since)
        .aggregate(t=Avg("avg_tone"))["t"]
    )
    return _round_tone(avg)


def rolling_volume(topic: str, days: int) -> int:
    since = datetime.now(timezone.utc) - timedelta(days=days)
    total = (
        TopicSnapshot.objects.filter(topic_query=topic, snapshot_date__gte=since)
        .aggregate(v=Sum("article_count"))["v"]
    )
    return int(total or 0)


def source_country_breakdown(topic: str, days: int = 7) -> list[dict]:
    """Aggregate source_countries JSON across recent snapshots → ranked list."""
    since = datetime.now(timezone.utc) - timedelta(days=days)
    counter: Counter = Counter()
    for snap in TopicSnapshot.objects.filter(
        topic_query=topic, snapshot_date__gte=since
    ).values_list("source_countries", flat=True):
        for country, count in (snap or {}).items():
            counter[country] += count
    return [{"country": c, "count": n} for c, n in counter.most_common(60)]


def language_breakdown(topic: str, days: int = 7) -> list[dict]:
    """Aggregate the languages JSON across recent snapshots → ranked list.

    Populated from ArticleMention (DOC API) data merged into snapshots; empty
    until the DOC article sweep has run.
    """
    since = datetime.now(timezone.utc) - timedelta(days=days)
    counter: Counter = Counter()
    for langs in TopicSnapshot.objects.filter(
        topic_query=topic, snapshot_date__gte=since
    ).values_list("languages", flat=True):
        for language, count in (langs or {}).items():
            counter[language] += count
    return [{"language": lang, "count": n} for lang, n in counter.most_common(20)]


def topic_breakdown_for_indonesia(days: int = 30) -> list[dict]:
    """Volume per watched topic over N days (Indonesia theme breakdown)."""
    from apps.ingestion.parsers import WATCHED_TOPICS

    out = []
    for topic in WATCHED_TOPICS:
        vol = rolling_volume(topic, days)
        if vol:
            out.append({"topic": topic, "count": vol})
    out.sort(key=lambda x: x["count"], reverse=True)
    return out


def country_summary(country_code: str, days: int = 30) -> dict:
    """Generic per-country aggregate from RawGDELTEvent (used by Compare)."""
    since = date.today() - timedelta(days=days)
    from django.db.models import Q

    qs = RawGDELTEvent.objects.filter(
        Q(action_geo_country=country_code)
        | Q(actor1_country=country_code)
        | Q(actor2_country=country_code),
        event_date__gte=since,
    )
    agg = qs.aggregate(
        n=Count("id"),
        tone=Avg("avg_tone"),
        articles=Sum("num_articles"),
    )
    return {
        "country": country_code,
        "article_count": int(agg["articles"] or 0),
        "event_count": int(agg["n"] or 0),
        "avg_tone": _round_tone(agg["tone"]),
        "reliable": (agg["n"] or 0) >= MIN_AGGREGATE_ROWS,
    }
