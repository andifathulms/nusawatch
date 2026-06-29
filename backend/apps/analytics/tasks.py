"""Analytics Celery tasks — surge detection + surge lifecycle."""
from __future__ import annotations

import logging
from datetime import datetime, timedelta, timezone

from celery import shared_task

from apps.ingestion.parsers import WATCHED_TOPICS
from apps.snapshots.models import SurgeEvent, TopicSnapshot

from .surge import (
    MIN_BASELINE_ARTICLES,
    SURGE_THRESHOLD,
    baseline_article_count,
    calculate_surge_score,
)

logger = logging.getLogger("apps.analytics")


@shared_task
def run_surge_detection() -> dict:
    """Score every watched topic; create SurgeEvent rows for 2x+ surges.

    Suppresses surges on topics with a baseline below MIN_BASELINE_ARTICLES.
    """
    now = datetime.now(timezone.utc)
    created = 0

    for topic in WATCHED_TOPICS:
        baseline = baseline_article_count(topic)
        if baseline < MIN_BASELINE_ARTICLES:
            continue

        score = calculate_surge_score(topic)
        latest = (
            TopicSnapshot.objects.filter(topic_query=topic)
            .order_by("-snapshot_date")
            .first()
        )
        # Mirror the score onto the most recent snapshot for the topic.
        if latest:
            TopicSnapshot.objects.filter(pk=latest.pk).update(surge_score=score)

        if score < SURGE_THRESHOLD:
            continue

        primary_country = ""
        if latest and latest.source_countries:
            primary_country = max(
                latest.source_countries, key=latest.source_countries.get
            )[:3]

        # Avoid duplicate active surges within the window.
        already = SurgeEvent.objects.filter(
            topic_query=topic,
            is_active=True,
            detected_at__gte=now - timedelta(hours=6),
        ).exists()
        if already:
            continue

        SurgeEvent.objects.create(
            topic_query=topic,
            detected_at=now,
            baseline_volume=round(baseline, 2),
            current_volume=latest.article_count if latest else 0,
            surge_ratio=score,
            primary_country=primary_country,
            avg_tone=latest.avg_tone if latest else None,
            is_active=True,
        )
        created += 1

    logger.info("[surge] detection complete new_surges=%s", created)
    return {"new_surges": created}


@shared_task
def evaluate_surge_events() -> dict:
    """Close surges whose volume has fallen back below the threshold."""
    resolved = 0
    for surge in SurgeEvent.objects.filter(is_active=True):
        score = calculate_surge_score(surge.topic_query)
        if score < SURGE_THRESHOLD:
            surge.is_active = False
            surge.save(update_fields=["is_active", "updated_at"])
            resolved += 1
    logger.info("[surge] evaluation complete resolved=%s", resolved)
    return {"resolved": resolved}
