"""Surge detection — compare recent coverage volume to a rolling baseline.

Never call inline — always via the Celery task in tasks.py.

Design note
-----------
The original PRD sketch compared a 6-hour window to a 7-day baseline and
normalised with ``window_hours / (7*24)``. That assumes several snapshots per
day. Our pipeline writes ONE snapshot per topic per day (a daily total), so a
6-hour window almost never contains a row and the ``/7`` term inflated every
score ~7x — surges tripped on noise.

This recalibration is day-aware and dimensionally consistent: compare the recent
daily rate to the average daily volume over the preceding baseline window
(excluding the recent window so a spike can't inflate its own baseline).

    surge_score = recent_daily_rate / baseline_daily_avg
    flag if surge_score >= SURGE_THRESHOLD and baseline >= MIN_BASELINE_ARTICLES
"""
from __future__ import annotations

import logging
from datetime import timedelta

from django.db.models import Avg, Sum
from django.utils import timezone

from apps.snapshots.models import TopicSnapshot

logger = logging.getLogger("apps.analytics")

SURGE_THRESHOLD = 2.0       # 2x the typical day = surge
SURGE_RECENT_DAYS = 1       # the "now" window (today's running total)
SURGE_BASELINE_DAYS = 7     # rolling baseline length
MIN_BASELINE_ARTICLES = 5   # don't surge on near-zero baselines


def _recent_daily_rate(topic: str, recent_days: int) -> float:
    """Average daily article volume over the most recent `recent_days`."""
    now = timezone.now()
    total = (
        TopicSnapshot.objects.filter(
            topic_query=topic,
            snapshot_date__gte=now - timedelta(days=recent_days),
        ).aggregate(total=Sum("article_count"))["total"]
        or 0
    )
    return total / recent_days


def baseline_daily_average(
    topic: str,
    baseline_days: int = SURGE_BASELINE_DAYS,
    recent_days: int = SURGE_RECENT_DAYS,
) -> float:
    """Mean daily article_count over the baseline window, excluding the recent
    window so a current spike does not inflate the baseline it is judged against.
    """
    now = timezone.now()
    return (
        TopicSnapshot.objects.filter(
            topic_query=topic,
            snapshot_date__gte=now - timedelta(days=baseline_days),
            snapshot_date__lt=now - timedelta(days=recent_days),
        ).aggregate(avg=Avg("article_count"))["avg"]
        or 0.0
    )


def calculate_surge_score(
    topic: str,
    recent_days: int = SURGE_RECENT_DAYS,
    baseline_days: int = SURGE_BASELINE_DAYS,
) -> float:
    """Ratio of the recent daily rate to the baseline daily average.

    Returns 0.0 when there is no usable baseline (caller also guards on
    MIN_BASELINE_ARTICLES), so a cold-start topic never reports a surge.
    """
    baseline = baseline_daily_average(topic, baseline_days, recent_days)
    if baseline <= 0:
        return 0.0
    recent = _recent_daily_rate(topic, recent_days)
    return round(recent / baseline, 2)


# Backwards-compatible alias for the previous helper name.
def baseline_article_count(topic: str) -> float:
    return baseline_daily_average(topic)
