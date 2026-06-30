"""GDELT DOC 2.0 API client — article-level search for NarrativeMap.

The DOC API has no key and is proxied through the backend (never called from
the browser). It returns articles but NOT tone scores — tone comes from the
Event/GKG tables.
"""
from __future__ import annotations

import logging
from datetime import datetime, timezone

import requests
from celery import shared_task

logger = logging.getLogger("apps.ingestion")

DOC_BASE = "https://api.gdeltproject.org/api/v2/doc/doc"
HTTP_TIMEOUT = 30


def search_articles(
    query: str,
    *,
    timespan: str = "7d",
    maxrecords: int = 250,
    sourcelang: str | None = None,
    mode: str = "artlist",
) -> list[dict]:
    """Query the DOC 2.0 API and return a list of article dicts.

    Returns [] on any API error so callers degrade gracefully.
    """
    full_query = query
    if sourcelang:
        full_query = f"{query} sourcelang:{sourcelang}"

    params = {
        "query": full_query,
        "mode": mode,
        "maxrecords": maxrecords,
        "format": "json",
        "timespan": timespan,
        "sort": "datedesc",
    }
    try:
        resp = requests.get(DOC_BASE, params=params, timeout=HTTP_TIMEOUT)
        resp.raise_for_status()
        # DOC API occasionally returns empty body or HTML on throttling.
        if not resp.text.strip().startswith("{"):
            return []
        return resp.json().get("articles", [])
    except (requests.RequestException, ValueError) as exc:
        logger.warning("[DOC API] query=%r failed: %s", query, exc)
        return []


def _parse_seendate(value: str):
    # GDELT seendate format: 20240315T143000Z
    try:
        return datetime.strptime(value, "%Y%m%dT%H%M%SZ").replace(tzinfo=timezone.utc)
    except (TypeError, ValueError):
        return None


@shared_task
def fetch_topic_articles(query: str, timespan: str = "7d", store: bool = True) -> int:
    """Fetch DOC articles for a topic and (optionally) persist ArticleMentions."""
    from apps.events.models import ArticleMention

    articles = search_articles(query, timespan=timespan)
    if not store:
        return len(articles)

    stored = 0
    for art in articles:
        seen = _parse_seendate(art.get("seendate", ""))
        if not seen or not art.get("url"):
            continue
        ArticleMention.objects.update_or_create(
            article_url=art["url"],
            topic_query=query,
            defaults={
                "article_date": seen,
                "source_domain": art.get("domain", "")[:255],
                "source_country": art.get("sourcecountry", "")[:64],
                "language": art.get("language", "")[:64],
            },
        )
        stored += 1
    logger.info("[DOC API] topic=%r stored=%s", query, stored)
    return stored


@shared_task
def fetch_watched_topic_articles(timespan: str = "1d") -> dict:
    """Fetch DOC articles for every watched topic (hourly beat task).

    This is the only path that populates ArticleMention with article-level
    language/source data, which IKN framing/article samples and the language
    breakdown depend on. Kept on a slower cadence than CSV ingestion to respect
    the keyless DOC API.
    """
    from apps.ingestion.parsers import WATCHED_TOPICS

    total = 0
    for topic in WATCHED_TOPICS:
        total += fetch_topic_articles(topic, timespan=timespan)
    logger.info("[DOC API] watched-topic sweep stored=%s", total)
    return {"stored": total, "topics": len(WATCHED_TOPICS)}
