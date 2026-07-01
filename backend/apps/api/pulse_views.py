"""PulseBoard endpoints — real-time global surge radar."""
from datetime import datetime, timedelta, timezone

from rest_framework.response import Response
from rest_framework.views import APIView

from apps.snapshots.models import SurgeEvent, TopicSnapshot

from . import selectors
from .serializers import SurgeEventSerializer


class PulseSurgesView(APIView):
    """Top surging topics right now (active, ranked by ratio)."""

    def get(self, request):
        limit = int(request.query_params.get("limit", 10))
        only_id = request.query_params.get("indonesia") in ("1", "true", "yes")
        qs = SurgeEvent.objects.filter(is_active=True)
        if only_id:
            qs = qs.filter(primary_country="ID")
        qs = qs.order_by("-surge_ratio", "-detected_at")[:limit]
        # Most recent surge of all (active or resolved) — powers the empty state.
        recent_qs = SurgeEvent.objects.all()
        if only_id:
            recent_qs = recent_qs.filter(primary_country="ID")
        recent = recent_qs.order_by("-detected_at").first()
        return Response(
            {
                "results": SurgeEventSerializer(qs, many=True).data,
                "most_recent": SurgeEventSerializer(recent).data if recent else None,
            }
        )


class PulseSurgeArticlesView(APIView):
    """The driver articles behind a single surge — the 'why' on expand."""

    def get(self, request, pk):
        try:
            surge = SurgeEvent.objects.get(pk=pk)
        except SurgeEvent.DoesNotExist:
            return Response({"results": []}, status=404)
        limit = int(request.query_params.get("limit", 4))
        return Response(
            {
                "surge_id": surge.pk,
                "topic_query": surge.topic_query,
                "results": selectors.surge_driver_articles(surge, limit),
            }
        )


class PulseHeatmapView(APIView):
    """World heatmap data: per-country volume + mean tone over recent snapshots."""

    def get(self, request):
        hours = int(request.query_params.get("hours", 24))
        since = datetime.now(timezone.utc) - timedelta(hours=hours)
        country_vol: dict = {}
        country_tone: dict = {}
        for snap in TopicSnapshot.objects.filter(snapshot_date__gte=since):
            for country, count in (snap.source_countries or {}).items():
                country_vol[country] = country_vol.get(country, 0) + count
                if snap.avg_tone is not None:
                    country_tone.setdefault(country, []).append(snap.avg_tone)
        results = [
            {
                "country": c,
                "volume": v,
                "avg_tone": round(sum(country_tone[c]) / len(country_tone[c]), 1)
                if country_tone.get(c)
                else None,
            }
            for c, v in sorted(country_vol.items(), key=lambda x: -x[1])
        ]
        return Response({"results": results})


class PulseExtremesView(APIView):
    """Most positive and most negative trending topics right now."""

    def get(self, request):
        hours = int(request.query_params.get("hours", 24))
        since = datetime.now(timezone.utc) - timedelta(hours=hours)
        snaps = TopicSnapshot.objects.filter(
            snapshot_date__gte=since, avg_tone__isnull=False, article_count__gte=10
        )
        most_positive = snaps.order_by("-avg_tone").first()
        most_negative = snaps.order_by("avg_tone").first()

        def fmt(s):
            if not s:
                return None
            return {
                "topic": s.topic_query,
                "avg_tone": round(s.avg_tone, 1),
                "article_count": s.article_count,
            }

        return Response(
            {"most_positive": fmt(most_positive), "most_negative": fmt(most_negative)}
        )
