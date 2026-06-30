"""Tests for read-side query helpers (database-backed)."""
from datetime import date, timedelta

from django.test import TestCase
from django.utils import timezone

from apps.api import selectors
from apps.events.models import RawGDELTEvent
from apps.snapshots.models import TopicSnapshot


class SnapshotSelectorTests(TestCase):
    def setUp(self):
        now = timezone.now()
        for d in range(5):
            TopicSnapshot.objects.create(
                topic_query="indonesia",
                snapshot_date=now - timedelta(days=d),
                article_count=100 + d,
                avg_tone=2.0,
                source_countries={"ID": 40, "US": 10},
                languages={"English": 30, "Indonesian": 20},
            )

    def test_sentiment_history_returns_points(self):
        rows = selectors.sentiment_history("indonesia", days=30)
        self.assertEqual(len(rows), 5)
        self.assertIn("article_count", rows[0])
        self.assertIn("avg_tone", rows[0])

    def test_rolling_tone_is_rounded_to_one_decimal(self):
        tone = selectors.rolling_tone("indonesia", days=30)
        self.assertEqual(tone, round(tone, 1))

    def test_rolling_volume_sums_counts(self):
        self.assertEqual(selectors.rolling_volume("indonesia", days=30), sum(range(100, 105)))

    def test_source_country_breakdown_aggregates_json(self):
        result = selectors.source_country_breakdown("indonesia", days=30)
        countries = {r["country"]: r["count"] for r in result}
        self.assertEqual(countries["ID"], 40 * 5)
        self.assertEqual(countries["US"], 10 * 5)

    def test_language_breakdown_aggregates_json(self):
        result = selectors.language_breakdown("indonesia", days=30)
        langs = {r["language"]: r["count"] for r in result}
        self.assertEqual(langs["English"], 30 * 5)


class CountrySummaryTests(TestCase):
    def test_reliable_flag_requires_min_rows(self):
        today = date.today()
        for i in range(12):
            RawGDELTEvent.objects.create(
                gdelt_event_id=1000 + i,
                event_date=today - timedelta(days=i % 5),
                action_geo_country="ID",
                actor1_country="ID",
                avg_tone=1.5,
                num_articles=3,
                num_mentions=5,
            )
        summary = selectors.country_summary("ID", days=30)
        self.assertEqual(summary["country"], "ID")
        self.assertEqual(summary["event_count"], 12)
        self.assertTrue(summary["reliable"])

    def test_unknown_country_is_not_reliable(self):
        summary = selectors.country_summary("ZZ", days=30)
        self.assertEqual(summary["event_count"], 0)
        self.assertFalse(summary["reliable"])
