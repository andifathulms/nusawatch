"""IKN Watch endpoints — focused on Ibu Kota Nusantara coverage."""
from datetime import datetime, timedelta, timezone

from rest_framework.response import Response
from rest_framework.views import APIView

from apps.analytics.framing import FRAMES, frame_breakdown
from apps.events.models import ArticleMention

from . import selectors
from .serializers import ArticleMentionSerializer

# IKN is tracked under the "nusantara" / "ikn" watched topics; we aggregate both.
IKN_TOPICS = ["nusantara", "ikn", "ibu kota nusantara"]


def _combined_history(days: int):
    merged: dict = {}
    for topic in IKN_TOPICS:
        for point in selectors.sentiment_history(topic, days):
            key = point["date"]
            if key not in merged:
                merged[key] = {"date": key, "article_count": 0, "_tones": []}
            merged[key]["article_count"] += point["article_count"]
            if point["avg_tone"] is not None:
                merged[key]["_tones"].append(point["avg_tone"])
    out = []
    for key in sorted(merged):
        row = merged[key]
        tones = row.pop("_tones")
        row["avg_tone"] = round(sum(tones) / len(tones), 1) if tones else None
        out.append(row)
    return out


class IKNSummaryView(APIView):
    def get(self, request):
        tone = next(
            (selectors.rolling_tone(t, 30) for t in IKN_TOPICS if selectors.rolling_tone(t, 30) is not None),
            None,
        )
        volume = sum(selectors.rolling_volume(t, 30) for t in IKN_TOPICS)
        return Response(
            {
                "topic": "ikn",
                "avg_tone_30d": tone,
                "articles_30d": volume,
                "sources": selectors.source_country_breakdown("nusantara", 30),
                "disclaimer": (
                    "Data sourced from GDELT Project. Aggregated signals only — "
                    "not a substitute for primary source verification."
                ),
            }
        )


class IKNSentimentHistoryView(APIView):
    """Monthly-resolution sentiment from 2022 to present (default ~3 years)."""

    def get(self, request):
        days = int(request.query_params.get("days", 365 * 3))
        return Response({"results": _combined_history(days)})


class IKNFramingView(APIView):
    """Frame breakdown (investment / environment / political / ...) for IKN."""

    def get(self, request):
        days = int(request.query_params.get("days", 90))
        since = datetime.now(timezone.utc) - timedelta(days=days)
        mentions = ArticleMention.objects.filter(
            topic_query__in=IKN_TOPICS, article_date__gte=since
        )
        # Frame keyword-matches against domain + url tokens as a v1 proxy.
        texts = [f"{m.source_domain} {m.article_url}" for m in mentions]
        breakdown = frame_breakdown(texts)
        return Response(
            {
                "frames": [
                    {"frame": f, "count": breakdown.get(f, 0)}
                    for f in list(FRAMES.keys()) + ["other"]
                ],
                "total": len(texts),
            }
        )


class IKNArticlesView(APIView):
    """Recent IKN article samples with tone label + source country."""

    def get(self, request):
        limit = int(request.query_params.get("limit", 10))
        mentions = ArticleMention.objects.filter(topic_query__in=IKN_TOPICS).order_by(
            "-article_date"
        )[:limit]
        return Response({"results": ArticleMentionSerializer(mentions, many=True).data})
