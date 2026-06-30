"""Unit tests for the GDELT 2.0 CSV parser.

These guard the two bugs that bit us in production: the +1 column-index shift
(num_articles read AvgTone) and the over-strict relevance AND-gate. Pure
functions — no database needed (SimpleTestCase).
"""
from django.test import SimpleTestCase

from apps.ingestion import parsers
from apps.ingestion.parsers import COL, NUM_COLUMNS


def make_row(**overrides) -> list[str]:
    """Build a 61-column GDELT export row, setting fields by COL name."""
    row = [""] * NUM_COLUMNS
    for name, value in overrides.items():
        row[COL[name]] = str(value)
    return row


class ParseRowColumnMappingTests(SimpleTestCase):
    def test_maps_each_column_to_the_right_field(self):
        row = make_row(
            GLOBALEVENTID=123456789,
            SQLDATE=20260615,
            EventCode="043",
            GoldsteinScale=3.4,
            NumMentions=12,
            NumSources=5,
            NumArticles=7,
            AvgTone=-2.5,
            ActionGeo_CountryCode="ID",
            ActionGeo_Lat=-6.2,
            ActionGeo_Long=106.8,
            Actor1CountryCode="ID",
            SOURCEURL="https://example.com/story",
        )
        out = parsers.parse_row(row)
        self.assertIsNotNone(out)
        self.assertEqual(out["gdelt_event_id"], 123456789)
        self.assertEqual(out["event_date"].isoformat(), "2026-06-15")
        self.assertEqual(out["event_code"], "043")
        self.assertEqual(out["goldstein_scale"], 3.4)
        self.assertEqual(out["num_mentions"], 12)
        self.assertEqual(out["num_sources"], 5)
        self.assertEqual(out["action_geo_country"], "ID")

    def test_num_articles_and_avg_tone_are_not_swapped(self):
        # Regression for the +1 column shift: num_articles must read col 33
        # (a count), avg_tone must read col 34 (a -10..+10 sentiment).
        row = make_row(NumArticles=7, AvgTone=-2.5, GLOBALEVENTID=1, SQLDATE=20260101)
        out = parsers.parse_row(row)
        self.assertEqual(out["num_articles"], 7)
        self.assertEqual(out["avg_tone"], -2.5)
        self.assertNotEqual(out["num_articles"], out["avg_tone"])

    def test_too_few_columns_returns_none(self):
        self.assertIsNone(parsers.parse_row(["only", "a", "few"]))

    def test_invalid_id_or_date_returns_none(self):
        self.assertIsNone(parsers.parse_row(make_row(GLOBALEVENTID="", SQLDATE=20260101)))
        self.assertIsNone(parsers.parse_row(make_row(GLOBALEVENTID=5, SQLDATE="notadate")))


class RelevanceTests(SimpleTestCase):
    def _row(self, **kw):
        base = dict(
            action_geo_country="",
            actor1_country="",
            actor2_country="",
            num_mentions=1,
            source_url="",
            actor1_name="",
            actor2_name="",
        )
        base.update(kw)
        return base

    def test_indonesia_geo_is_relevant_even_with_one_mention(self):
        self.assertTrue(parsers.is_relevant(self._row(action_geo_country="ID")))

    def test_indonesia_actor_is_relevant(self):
        self.assertTrue(parsers.is_relevant(self._row(actor2_country="ID")))

    def test_high_mentions_is_relevant(self):
        self.assertTrue(parsers.is_relevant(self._row(num_mentions=3)))

    def test_keyword_in_url_is_relevant(self):
        self.assertTrue(
            parsers.is_relevant(self._row(source_url="https://x.com/asean-summit"))
        )

    def test_irrelevant_row_is_dropped(self):
        # No ID, mentions below threshold, no keyword.
        self.assertFalse(
            parsers.is_relevant(self._row(action_geo_country="US", num_mentions=1))
        )


class MatchedTopicsTests(SimpleTestCase):
    def test_indonesia_geo_yields_indonesia_topic(self):
        row = dict(
            source_url="", actor1_name="", actor2_name="",
            action_geo_country="ID", actor1_country="", actor2_country="",
        )
        self.assertIn("indonesia", parsers.matched_topics(row))

    def test_keyword_yields_matching_topic(self):
        # Matching is a literal substring, so the watched phrase "palm oil"
        # must appear verbatim (here in an actor name, not a hyphenated URL).
        row = dict(
            source_url="https://x.com/story",
            actor1_name="Indonesian Palm Oil Association",
            actor2_name="",
            action_geo_country="", actor1_country="", actor2_country="",
        )
        self.assertIn("palm oil", parsers.matched_topics(row))
