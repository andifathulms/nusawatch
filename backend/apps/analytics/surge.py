"""Surge detection — compare recent coverage volume to a 7-day baseline.

Never call inline — always via the Celery task in tasks.py.
"""
from __future__ import annotations

import logging
from datetime import datetime, timedelta, timezone

from django.db.models import Avg, Sum

from apps.snapshots.models import TopicSnapshot

logger = logging.getLogger("apps.analytics")

SURGE_THRESHOLD = 2.0       # 2x baseline = surge
SURGE_WINDOW_HOURS = 6      # compare last 6h to 7-day baseline
MIN_BASELINE_ARTICLES = 5   # don't surge on near-zero baselines


def calculate_surge_score(topic: str, window_hours: int = SURGE_WINDOW_HOURS) -> float:
    """Compare recent volume to the rolling 7-day baseline.

    surge_score = recent_rate / baseline_rate; flag as surge if >= 2.0.
    """
    now = datetime.now(timezone.utc)

    recent_count = (
        TopicSnapshot.objects.filter(
            topic_query=topic,
            snapshot_date__gte=now - timedelta(hours=window_hours),
        ).aggregate(total=Sum("article_count"))["total"]
        or 0
    )

    baseline_count = (
        TopicSnapshot.objects.filter(
            topic_query=topic,
            snapshot_date__gte=now - timedelta(days=7),
            snapshot_date__lt=now - timedelta(hours=window_hours),
        ).aggregate(avg=Avg("article_count"))["avg"]
        or 1
    )

    # Normalize the baseline to the same window length as `recent`.
    baseline_rate = baseline_count * (window_hours / (7 * 24))
    surge_score = recent_count / max(baseline_rate, 1)
    return round(surge_score, 2)


def baseline_article_count(topic: str) -> float:
    """Mean daily article_count over the 7-day baseline (for suppression)."""
    now = datetime.now(timezone.utc)
    return (
        TopicSnapshot.objects.filter(
            topic_query=topic,
            snapshot_date__gte=now - timedelta(days=7),
        ).aggregate(avg=Avg("article_count"))["avg"]
        or 0.0
    )
