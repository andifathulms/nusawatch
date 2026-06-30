"""API endpoint tests (DRF APITestCase). No external network — DOC API mocked."""
from datetime import timedelta
from unittest.mock import patch

from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from apps.snapshots.models import SurgeEvent, TopicSnapshot


class IndonesiaEndpointTests(APITestCase):
    def setUp(self):
        now = timezone.now()
        for d in range(3):
            TopicSnapshot.objects.create(
                topic_query="indonesia",
                snapshot_date=now - timedelta(days=d),
                article_count=120,
                avg_tone=2.3,
                source_countries={"ID": 50, "US": 12},
                languages={"English": 40},
            )

    def test_summary_shape(self):
        res = self.client.get("/api/indonesia/summary/")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        body = res.json()
        self.assertIn("sentiment", body)
        self.assertIn("volume", body)
        self.assertIn("disclaimer", body)

    def test_sentiment_history(self):
        res = self.client.get("/api/indonesia/sentiment/history/?days=90")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(res.json()["results"]), 3)

    def test_sources_and_languages(self):
        self.assertEqual(self.client.get("/api/indonesia/sources/").status_code, 200)
        langs = self.client.get("/api/indonesia/languages/").json()["results"]
        self.assertTrue(any(l["language"] == "English" for l in langs))


class PulseEndpointTests(APITestCase):
    def test_surges_lists_active_only(self):
        now = timezone.now()
        SurgeEvent.objects.create(
            topic_query="rupiah", detected_at=now, surge_ratio=3.1,
            current_volume=40, baseline_volume=12, primary_country="ID",
            avg_tone=-1.2, is_active=True,
        )
        SurgeEvent.objects.create(
            topic_query="bali", detected_at=now, surge_ratio=2.2,
            current_volume=20, baseline_volume=9, is_active=False,
        )
        res = self.client.get("/api/pulse/surges/")
        self.assertEqual(res.status_code, 200)
        topics = [s["topic_query"] for s in res.json()["results"]]
        self.assertIn("rupiah", topics)
        self.assertNotIn("bali", topics)

    def test_indonesia_filter(self):
        now = timezone.now()
        SurgeEvent.objects.create(
            topic_query="rupiah", detected_at=now, surge_ratio=3.1,
            primary_country="ID", is_active=True,
        )
        SurgeEvent.objects.create(
            topic_query="gaza", detected_at=now, surge_ratio=4.0,
            primary_country="PS", is_active=True,
        )
        res = self.client.get("/api/pulse/surges/?indonesia=1")
        topics = [s["topic_query"] for s in res.json()["results"]]
        self.assertEqual(topics, ["rupiah"])


class CompareEndpointTests(APITestCase):
    def test_missing_params_returns_400(self):
        self.assertEqual(self.client.get("/api/compare/?a=ID").status_code, 400)

    def test_returns_both_panels(self):
        res = self.client.get("/api/compare/?a=ID&b=MY")
        self.assertEqual(res.status_code, 200)
        body = res.json()
        self.assertEqual(body["a"]["country"], "ID")
        self.assertEqual(body["b"]["country"], "MY")


class TopicSearchEndpointTests(APITestCase):
    def test_requires_query(self):
        self.assertEqual(self.client.get("/api/topic/search/").status_code, 400)

    @patch("apps.api.topic_views.search_articles")
    def test_search_aggregates_articles(self, mock_search):
        mock_search.return_value = [
            {"url": "https://a.com/1", "title": "t1", "domain": "a.com",
             "language": "English", "sourcecountry": "United States",
             "seendate": "20260615T120000Z", "socialimage": ""},
            {"url": "https://b.com/2", "title": "t2", "domain": "b.com",
             "language": "Indonesian", "sourcecountry": "Indonesia",
             "seendate": "20260615T130000Z", "socialimage": ""},
        ]
        res = self.client.get("/api/topic/search/?q=palm+oil")
        self.assertEqual(res.status_code, 200)
        body = res.json()
        self.assertEqual(body["article_count"], 2)
        self.assertEqual(len(body["source_countries"]), 2)
        mock_search.assert_called_once()
