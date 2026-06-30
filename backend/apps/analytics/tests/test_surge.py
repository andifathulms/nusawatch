"""Tests for surge detection (database-backed).

Surge is day-aware: today's daily volume vs the average daily volume over the
preceding baseline window.
"""
from datetime import timedelta

from django.test import TestCase
from django.utils import timezone

from apps.analytics import surge
from apps.analytics.tasks import run_surge_detection
from apps.snapshots.models import SurgeEvent, TopicSnapshot

TOPIC = "rupiah"  # a watched topic, so run_surge_detection iterates it


def make_snapshot(topic, when, count, tone=0.0, countries=None):
    return TopicSnapshot.objects.create(
        topic_query=topic,
        snapshot_date=when,
        article_count=count,
        avg_tone=tone,
        source_countries=countries or {},
    )


def seed_baseline(topic, per_day, countries=None):
    """Snapshots for days 2..7 ago (the baseline window, excludes today)."""
    now = timezone.now()
    for d in range(2, 8):
        make_snapshot(topic, now - timedelta(days=d), per_day, countries=countries)


class CalculateSurgeScoreTests(TestCase):
    def test_today_double_the_baseline_scores_above_threshold(self):
        seed_baseline(TOPIC, per_day=50)
        make_snapshot(TOPIC, timezone.now(), count=120)  # today ~2.4x
        self.assertGreaterEqual(surge.calculate_surge_score(TOPIC), surge.SURGE_THRESHOLD)

    def test_typical_day_scores_near_one(self):
        seed_baseline(TOPIC, per_day=50)
        make_snapshot(TOPIC, timezone.now(), count=52)
        self.assertLess(surge.calculate_surge_score(TOPIC), surge.SURGE_THRESHOLD)

    def test_no_baseline_returns_zero(self):
        # Only today's snapshot, no history → no usable baseline.
        make_snapshot(TOPIC, timezone.now(), count=999)
        self.assertEqual(surge.calculate_surge_score(TOPIC), 0.0)

    def test_spike_does_not_inflate_its_own_baseline(self):
        # Baseline excludes the recent window, so today's spike is judged
        # against the quiet prior days only.
        seed_baseline(TOPIC, per_day=10)
        make_snapshot(TOPIC, timezone.now(), count=40)
        self.assertGreaterEqual(surge.calculate_surge_score(TOPIC), 3.0)


class RunSurgeDetectionTests(TestCase):
    def test_creates_surge_event_when_spiking(self):
        seed_baseline(TOPIC, per_day=50, countries={"ID": 30})
        make_snapshot(TOPIC, timezone.now(), count=140, countries={"ID": 30})

        result = run_surge_detection()
        self.assertGreaterEqual(result["new_surges"], 1)
        ev = SurgeEvent.objects.get(topic_query=TOPIC, is_active=True)
        self.assertGreaterEqual(ev.surge_ratio, surge.SURGE_THRESHOLD)
        self.assertEqual(ev.primary_country, "ID")

    def test_suppresses_surge_below_min_baseline(self):
        seed_baseline(TOPIC, per_day=2)  # avg 2 < MIN_BASELINE_ARTICLES
        make_snapshot(TOPIC, timezone.now(), count=20)

        run_surge_detection()
        self.assertEqual(SurgeEvent.objects.filter(topic_query=TOPIC).count(), 0)

    def test_does_not_duplicate_active_surge(self):
        seed_baseline(TOPIC, per_day=50)
        make_snapshot(TOPIC, timezone.now(), count=140)

        run_surge_detection()
        run_surge_detection()  # second pass within the dedup window
        self.assertEqual(
            SurgeEvent.objects.filter(topic_query=TOPIC, is_active=True).count(), 1
        )
