"""Unit tests for the keyword framing classifier (pure functions)."""
from django.test import SimpleTestCase

from apps.analytics.framing import FRAMES, classify_frame, frame_breakdown


class ClassifyFrameTests(SimpleTestCase):
    def test_returns_dominant_frame(self):
        text = "A multi-billion infrastructure investment project broke ground"
        self.assertEqual(classify_frame(text), "investment")

    def test_environment_frame(self):
        self.assertEqual(
            classify_frame("deforestation and carbon emission concerns over the forest"),
            "environment",
        )

    def test_no_keyword_returns_other(self):
        self.assertEqual(classify_frame("a quiet day with nothing notable"), "other")

    def test_empty_text_returns_other(self):
        self.assertEqual(classify_frame(""), "other")
        self.assertEqual(classify_frame(None), "other")

    def test_case_insensitive(self):
        self.assertEqual(classify_frame("FLOOD and DISASTER RELIEF"), "disaster")


class FrameBreakdownTests(SimpleTestCase):
    def test_counts_every_frame_key(self):
        texts = [
            "investment billion infrastructure",
            "forest deforestation",
            "nothing here",
        ]
        result = frame_breakdown(texts)
        # All frames + 'other' are present as keys.
        for frame in FRAMES:
            self.assertIn(frame, result)
        self.assertIn("other", result)
        self.assertEqual(result["investment"], 1)
        self.assertEqual(result["environment"], 1)
        self.assertEqual(result["other"], 1)

    def test_total_matches_input_length(self):
        texts = ["government policy", "flood relief", "random text"]
        self.assertEqual(sum(frame_breakdown(texts).values()), len(texts))
