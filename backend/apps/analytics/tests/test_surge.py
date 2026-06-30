"""Tests for surge detection (database-backed)."""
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


class CalculateSurgeScoreTests(TestCase):
    def test_spike_against_baseline_scores_above_threshold(self):
        now = timezone.now()
        for d in range(1, 7):  # 7-day baseline, all older than the 6h window
            make_snapshot(TOPIC, now - timedelta(days=d), count=50)
        make_snapshot(TOPIC, now - timedelta(hours=1), count=40)  # recent spike

        score = surge.calculate_surge_score(TOPIC)
        self.assertGreaterEqual(score, surge.SURGE_THRESHOLD)

    def test_quiet_topic_scores_low(self):
        now = timezone.now()
        for d in range(1, 7):
            make_snapshot(TOPIC, now - timedelta(days=d), count=50)
        # tiny recent volume → below threshold
        make_snapshot(TOPIC, now - timedelta(hours=1), count=1)
        self.assertLess(surge.calculate_surge_score(TOPIC), surge.SURGE_THRESHOLD)


class RunSurgeDetectionTests(TestCase):
    def test_creates_surge_event_when_spiking(self):
        now = timezone.now()
        for d in range(1, 7):
            make_snapshot(TOPIC, now - timedelta(days=d), count=50, countries={"ID": 30})
        make_snapshot(TOPIC, now - timedelta(hours=1), count=45, countries={"ID": 30})

        result = run_surge_detection()
        self.assertGreaterEqual(result["new_surges"], 1)
        ev = SurgeEvent.objects.get(topic_query=TOPIC, is_active=True)
        self.assertGreaterEqual(ev.surge_ratio, surge.SURGE_THRESHOLD)
        self.assertEqual(ev.primary_country, "ID")

    def test_suppresses_surge_below_min_baseline(self):
        now = timezone.now()
        # baseline average well below MIN_BASELINE_ARTICLES
        for d in range(1, 7):
            make_snapshot(TOPIC, now - timedelta(days=d), count=2)
        make_snapshot(TOPIC, now - timedelta(hours=1), count=20)

        run_surge_detection()
        self.assertEqual(SurgeEvent.objects.filter(topic_query=TOPIC).count(), 0)

    def test_does_not_duplicate_active_surge(self):
        now = timezone.now()
        for d in range(1, 7):
            make_snapshot(TOPIC, now - timedelta(days=d), count=50)
        make_snapshot(TOPIC, now - timedelta(hours=1), count=45)

        run_surge_detection()
        run_surge_detection()  # second pass within the 6h window
        self.assertEqual(
            SurgeEvent.objects.filter(topic_query=TOPIC, is_active=True).count(), 1
        )
