"""Indonesia Global Lens endpoints."""
from rest_framework.response import Response
from rest_framework.views import APIView

from . import selectors

TOPIC = "indonesia"


class IndonesiaSummaryView(APIView):
    """Sentiment gauge + volume + topic breakdown for the homepage hero."""

    def get(self, request):
        return Response(
            {
                "topic": TOPIC,
                "sentiment": {
                    "tone_7d": selectors.rolling_tone(TOPIC, 7),
                    "tone_30d": selectors.rolling_tone(TOPIC, 30),
                },
                "volume": {
                    "articles_7d": selectors.rolling_volume(TOPIC, 7),
                    "articles_30d": selectors.rolling_volume(TOPIC, 30),
                    "articles_90d": selectors.rolling_volume(TOPIC, 90),
                },
                "topic_breakdown": selectors.topic_breakdown_for_indonesia(30),
                "disclaimer": (
                    "Data sourced from GDELT Project. Aggregated signals only — "
                    "not a substitute for primary source verification."
                ),
            }
        )


class IndonesiaSentimentHistoryView(APIView):
    """Daily sentiment over the last N days (default 90)."""

    def get(self, request):
        days = int(request.query_params.get("days", 90))
        return Response({"results": selectors.sentiment_history(TOPIC, days)})


class IndonesiaSourcesView(APIView):
    """Which countries cover Indonesia most this week."""

    def get(self, request):
        days = int(request.query_params.get("days", 7))
        return Response({"results": selectors.source_country_breakdown(TOPIC, days)})


class IndonesiaTopicsView(APIView):
    """Theme breakdown across watched Indonesia topics."""

    def get(self, request):
        days = int(request.query_params.get("days", 30))
        return Response({"results": selectors.topic_breakdown_for_indonesia(days)})


class IndonesiaLanguagesView(APIView):
    """Language breakdown of Indonesia coverage (from DOC API mentions)."""

    def get(self, request):
        days = int(request.query_params.get("days", 7))
        return Response({"results": selectors.language_breakdown(TOPIC, days)})


def _topics_param(request):
    """Optional ?topic=a,b filter → list[str] or None (all Indonesia coverage)."""
    raw = request.query_params.get("topic", "").strip()
    return [t.strip() for t in raw.split(",") if t.strip()] or None


class IndonesiaLanguageSentimentView(APIView):
    """Tone + volume split by language — how coverage reads across languages."""

    def get(self, request):
        days = int(request.query_params.get("days", 90))
        return Response(
            {"results": selectors.language_sentiment(_topics_param(request), days)}
        )


class IndonesiaOutletsView(APIView):
    """Tone + volume split by outlet — who frames Indonesia positively/negatively."""

    def get(self, request):
        days = int(request.query_params.get("days", 90))
        limit = int(request.query_params.get("limit", 12))
        return Response(
            {
                "results": selectors.outlet_sentiment(
                    _topics_param(request), days, limit
                )
            }
        )


class IndonesiaToneDistributionView(APIView):
    """Histogram of tone — polarized vs. consensus coverage (#9)."""

    def get(self, request):
        days = int(request.query_params.get("days", 90))
        return Response(
            selectors.tone_distribution(_topics_param(request), days)
        )


class IndonesiaMoversView(APIView):
    """Fastest-accelerating and -cooling watched topics by volume (#11)."""

    def get(self, request):
        window = int(request.query_params.get("window", 7))
        return Response(selectors.topic_movers(window))
