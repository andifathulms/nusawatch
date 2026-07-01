"""Read-side query helpers shared across API views.

All metrics aggregate many rows — never a single event (data-quality rule).
Tone is rounded to 1 decimal for display per the data-quality rules.
"""
from __future__ import annotations

from collections import Counter
from datetime import date, datetime, timedelta, timezone
from urllib.parse import urlparse

from django.db.models import Avg, Count, Q, Sum

from apps.events.models import ArticleMention, RawGDELTEvent
from apps.snapshots.models import SurgeEvent, TopicSnapshot

# Minimum rows before a metric is surfaced as a fact.
MIN_AGGREGATE_ROWS = 10
INDONESIA = "ID"
INDONESIA_TOPIC = "indonesia"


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


def topic_compare(topic: str, days: int = 30) -> dict:
    """Side-by-side narrative metrics for a single topic (used by Compare)."""
    volume = rolling_volume(topic, days)
    return {
        "topic": topic,
        "article_count": volume,
        "avg_tone": rolling_tone(topic, days),
        "momentum": topic_momentum(topic, 7),
        "history": sentiment_history(topic, days),
        "source_countries": source_country_breakdown(topic, days)[:5],
        "languages": language_breakdown(topic, days)[:5],
        "reliable": volume >= MIN_AGGREGATE_ROWS,
    }


def _mention_qs(topics: list[str] | None, days: int):
    """Article mentions within the window, optionally scoped to topic(s)."""
    since = datetime.now(timezone.utc) - timedelta(days=days)
    qs = ArticleMention.objects.filter(article_date__gte=since)
    if topics:
        qs = qs.filter(topic_query__in=topics)
    return qs


def language_sentiment(topics: list[str] | None = None, days: int = 90) -> list[dict]:
    """Tone + volume grouped by article language.

    Reveals whether coverage reads differently across languages (e.g. how
    Indonesian-language media frames a story vs. English or Chinese).
    """
    rows = (
        _mention_qs(topics, days)
        .exclude(language="")
        .values("language")
        .annotate(count=Count("id"), avg_tone=Avg("tone"))
        .order_by("-count")
    )
    return [
        {
            "language": r["language"],
            "count": r["count"],
            "avg_tone": _round_tone(r["avg_tone"]),
        }
        for r in rows
    ]


def outlet_sentiment(
    topics: list[str] | None = None, days: int = 90, limit: int = 12
) -> list[dict]:
    """Tone + volume grouped by news outlet (domain) — who frames how."""
    base = _mention_qs(topics, days).exclude(source_domain="")
    rows = (
        base.values("source_domain")
        .annotate(count=Count("id"), avg_tone=Avg("tone"))
        .order_by("-count")[:limit]
    )
    out = []
    for r in rows:
        # One outlet can publish from several source countries; show the dominant.
        top_country = (
            base.filter(source_domain=r["source_domain"])
            .exclude(source_country="")
            .values("source_country")
            .annotate(n=Count("id"))
            .order_by("-n")
            .first()
        )
        out.append(
            {
                "domain": r["source_domain"],
                "country": top_country["source_country"] if top_country else "",
                "count": r["count"],
                "avg_tone": _round_tone(r["avg_tone"]),
            }
        )
    return out


def tone_distribution(topics: list[str] | None = None, days: int = 90) -> dict:
    """Histogram of article tone — reveals polarized vs. consensus coverage.

    An average near zero can hide a 50/50 split; the distribution shows it.
    Buckets are width-2 bins across the -10..+10 tone scale.
    """
    tones = list(
        _mention_qs(topics, days)
        .exclude(tone=None)
        .values_list("tone", flat=True)
    )
    edges = list(range(-10, 11, 2))  # -10, -8, … 10 → 10 buckets
    buckets = []
    for i in range(len(edges) - 1):
        lo, hi = edges[i], edges[i + 1]
        last = i == len(edges) - 2
        count = sum(
            1 for t in tones if lo <= t <= hi if (last or t < hi)
        )
        buckets.append({"bin_start": lo, "bin_end": hi, "count": count})
    total = len(tones)
    positive = sum(1 for t in tones if t > 1)
    negative = sum(1 for t in tones if t < -1)
    return {
        "buckets": buckets,
        "total": total,
        "mean": _round_tone(sum(tones) / total) if total else None,
        "share_positive": round(positive / total, 2) if total else None,
        "share_negative": round(negative / total, 2) if total else None,
    }


def driver_articles(
    topic_query: str,
    primary_country: str | None = None,
    limit: int = 4,
    fallback_events: bool = True,
) -> list[dict]:
    """The articles most likely driving coverage of a topic — the 'why'.

    Prefers real article mentions tagged with the topic (these carry tone).
    When there are none and ``fallback_events`` is set, falls back to high-reach
    raw events involving ``primary_country`` so a surge always gets context.
    Topic pages pass ``fallback_events=False`` and supply their own DOC articles.
    """
    mentions = list(
        ArticleMention.objects.filter(topic_query=topic_query)
        .exclude(article_url="")
        .order_by("-article_date")[:limit]
    )
    if mentions:
        return [
            {
                "url": m.article_url,
                "domain": m.source_domain,
                "country": m.source_country,
                "language": m.language,
                "tone": _round_tone(m.tone),
                "date": m.article_date.date().isoformat(),
            }
            for m in mentions
        ]

    if not fallback_events:
        return []

    qs = RawGDELTEvent.objects.exclude(source_url="")
    if primary_country:
        qs = qs.filter(
            Q(action_geo_country=primary_country)
            | Q(actor1_country=primary_country)
            | Q(actor2_country=primary_country)
        )
    out: list[dict] = []
    seen: set[str] = set()
    # Over-fetch so de-duplication by URL still yields `limit` distinct stories.
    for e in qs.order_by("-num_articles", "-event_date")[: limit * 6]:
        if e.source_url in seen:
            continue
        seen.add(e.source_url)
        domain = urlparse(e.source_url).netloc.replace("www.", "")
        out.append(
            {
                "url": e.source_url,
                "domain": domain,
                "country": e.action_geo_country,
                "language": "",
                "tone": _round_tone(e.avg_tone),
                "date": e.event_date.isoformat(),
            }
        )
        if len(out) >= limit:
            break
    return out


def surge_driver_articles(surge, limit: int = 4) -> list[dict]:
    """Driver articles behind a surge — see :func:`driver_articles`."""
    return driver_articles(surge.topic_query, surge.primary_country, limit)


# ---- Momentum / velocity (#11) ----------------------------------------------

# Trend thresholds on window-over-window volume change.
_ACCEL_PCT = 25.0
_COOL_PCT = -25.0


def topic_momentum(topic: str, window: int = 7) -> dict | None:
    """Volume momentum: the recent N-day window vs. the preceding N days.

    Returns the percentage change, per-day velocity and a trend label
    (accelerating / steady / cooling). None when there's no volume either side.
    """
    now = datetime.now(timezone.utc)
    recent_start = now - timedelta(days=window)
    prior_start = now - timedelta(days=window * 2)
    qs = TopicSnapshot.objects.filter(topic_query=topic)
    current = int(
        qs.filter(snapshot_date__gte=recent_start).aggregate(v=Sum("article_count"))[
            "v"
        ]
        or 0
    )
    previous = int(
        qs.filter(
            snapshot_date__gte=prior_start, snapshot_date__lt=recent_start
        ).aggregate(v=Sum("article_count"))["v"]
        or 0
    )
    if current == 0 and previous == 0:
        return None

    change_pct = round((current - previous) / previous * 100, 1) if previous else None
    velocity = round((current - previous) / window, 1)
    if change_pct is None:
        trend = "accelerating" if current else "steady"
    elif change_pct >= _ACCEL_PCT:
        trend = "accelerating"
    elif change_pct <= _COOL_PCT:
        trend = "cooling"
    else:
        trend = "steady"

    return {
        "topic": topic,
        "window_days": window,
        "current_volume": current,
        "previous_volume": previous,
        "change_pct": change_pct,
        "velocity_per_day": velocity,
        "trend": trend,
    }


def topic_movers(window: int = 7) -> dict:
    """Fastest-accelerating and fastest-cooling watched topics."""
    from apps.ingestion.parsers import WATCHED_TOPICS

    rows = []
    for topic in WATCHED_TOPICS:
        m = topic_momentum(topic, window)
        if m and m["change_pct"] is not None:
            m["avg_tone"] = rolling_tone(topic, window)
            rows.append(m)
    accelerating = sorted(
        (r for r in rows if r["trend"] == "accelerating"),
        key=lambda x: -x["change_pct"],
    )
    cooling = sorted(
        (r for r in rows if r["trend"] == "cooling"), key=lambda x: x["change_pct"]
    )
    return {
        "window_days": window,
        "accelerating": accelerating[:8],
        "cooling": cooling[:8],
    }


# ---- Data freshness ---------------------------------------------------------

def _iso(dt):
    return dt.isoformat() if dt else None


def data_freshness() -> dict:
    """Last-ingested timestamps per source, plus an overall ``as_of``."""
    from django.db.models import Max

    events = RawGDELTEvent.objects.aggregate(m=Max("ingested_at"))["m"]
    mentions = ArticleMention.objects.aggregate(m=Max("ingested_at"))["m"]
    snapshots = TopicSnapshot.objects.aggregate(m=Max("updated_at"))["m"]
    as_of = max([t for t in (events, mentions, snapshots) if t], default=None)
    return {
        "as_of": _iso(as_of),
        "sources": {
            "events": _iso(events),
            "mentions": _iso(mentions),
            "snapshots": _iso(snapshots),
        },
    }


# ---- Weekly digest ----------------------------------------------------------

def weekly_digest() -> dict:
    """Structured 'state of Indonesia's coverage this week' facts.

    Returns numbers + entities only; the frontend composes localized prose so
    the digest reads naturally in either language.
    """
    momentum = topic_momentum(INDONESIA_TOPIC, 7)
    movers = topic_movers(7)

    # Topic tone extremes among watched topics (7-day rolling).
    from apps.ingestion.parsers import WATCHED_TOPICS

    toned = []
    for topic in WATCHED_TOPICS:
        tone = rolling_tone(topic, 7)
        vol = rolling_volume(topic, 7)
        if tone is not None and vol >= MIN_AGGREGATE_ROWS:
            toned.append({"topic": topic, "avg_tone": tone, "volume": vol})
    most_positive = max(toned, key=lambda x: x["avg_tone"], default=None)
    most_negative = min(toned, key=lambda x: x["avg_tone"], default=None)

    languages = language_sentiment(None, 7)
    outlets = outlet_sentiment(None, 7, limit=20)
    active_surges = SurgeEvent.objects.filter(is_active=True).count()

    def _extreme(rows, key, reverse):
        rows = [r for r in rows if r.get(key) is not None]
        return (
            sorted(rows, key=lambda r: r[key], reverse=reverse)[0] if rows else None
        )

    return {
        "period_days": 7,
        "headline": {
            "tone_7d": rolling_tone(INDONESIA_TOPIC, 7),
            "tone_30d": rolling_tone(INDONESIA_TOPIC, 30),
            "articles_7d": rolling_volume(INDONESIA_TOPIC, 7),
            "volume_change_pct": momentum["change_pct"] if momentum else None,
            "volume_trend": momentum["trend"] if momentum else None,
            "active_surges": active_surges,
        },
        "accelerating": movers["accelerating"][:3],
        "cooling": movers["cooling"][:3],
        "most_positive_topic": most_positive,
        "most_negative_topic": most_negative,
        "most_positive_language": _extreme(languages, "avg_tone", True),
        "most_negative_language": _extreme(languages, "avg_tone", False),
        "most_positive_outlet": _extreme(outlets, "avg_tone", True),
        "most_negative_outlet": _extreme(outlets, "avg_tone", False),
        "as_of": data_freshness()["as_of"],
    }
