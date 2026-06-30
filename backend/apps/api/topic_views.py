"""NarrativeMap endpoints — free-text topic intelligence.

Search proxies the GDELT DOC 2.0 API (backend-side) and blends in local
TopicSnapshot data when the term is a watched topic.
"""
from collections import Counter

from rest_framework.response import Response
from rest_framework.views import APIView

from apps.ingestion.tasks.gdelt_doc_api import search_articles
from apps.snapshots.models import SurgeEvent

from . import selectors


def _seen_to_iso(seendate: str) -> str:
    """GDELT seendate (YYYYMMDDTHHMMSSZ) → ISO date, best-effort."""
    if seendate and len(seendate) >= 8:
        return f"{seendate[0:4]}-{seendate[4:6]}-{seendate[6:8]}"
    return ""


def _topic_drivers(query: str, articles: list) -> list[dict]:
    """Driver articles for a topic: tagged mentions (with tone) if available,
    otherwise the topic-specific DOC results (no tone)."""
    drivers = selectors.driver_articles(query.lower(), limit=4, fallback_events=False)
    if drivers:
        return drivers
    return [
        {
            "url": a.get("url"),
            "domain": a.get("domain"),
            "country": a.get("sourcecountry"),
            "language": a.get("language"),
            "tone": None,
            "date": _seen_to_iso(a.get("seendate", "")),
        }
        for a in articles[:4]
        if a.get("url")
    ]


def _active_surge(query: str):
    surge = (
        SurgeEvent.objects.filter(topic_query=query.lower(), is_active=True)
        .order_by("-surge_ratio")
        .first()
    )
    if not surge:
        return None
    return {
        "surge_ratio": round(surge.surge_ratio, 1),
        "primary_country": surge.primary_country,
    }


def _domain_breakdown(articles):
    counter = Counter(a.get("domain", "") for a in articles if a.get("domain"))
    return [{"domain": d, "count": c} for d, c in counter.most_common(10)]


def _country_breakdown(articles):
    counter = Counter(a.get("sourcecountry", "") for a in articles if a.get("sourcecountry"))
    return [{"country": c, "count": n} for c, n in counter.most_common(60)]


def _language_breakdown(articles):
    counter = Counter(a.get("language", "") for a in articles if a.get("language"))
    return [{"language": lang, "count": n} for lang, n in counter.most_common(20)]


class TopicSearchView(APIView):
    """Full topic intelligence report for a free-text query."""

    def get(self, request):
        query = request.query_params.get("q", "").strip()
        if not query:
            return Response({"error": "q parameter is required"}, status=400)

        timespan = request.query_params.get("timespan", "7d")
        articles = search_articles(query, timespan=timespan, maxrecords=250)

        return Response(
            {
                "query": query,
                "article_count": len(articles),
                "source_countries": _country_breakdown(articles),
                "languages": _language_breakdown(articles),
                "top_domains": _domain_breakdown(articles),
                "articles": [
                    {
                        "url": a.get("url"),
                        "title": a.get("title"),
                        "domain": a.get("domain"),
                        "language": a.get("language"),
                        "sourcecountry": a.get("sourcecountry"),
                        "seendate": a.get("seendate"),
                        "socialimage": a.get("socialimage"),
                    }
                    for a in articles[:10]
                ],
                "local_history": selectors.sentiment_history(query.lower(), 90),
                "momentum": selectors.topic_momentum(query.lower(), 7),
                "surge": _active_surge(query),
                "drivers": _topic_drivers(query, articles),
                "disclaimer": (
                    "Data sourced from GDELT Project. Aggregated signals only — "
                    "not a substitute for primary source verification."
                ),
            }
        )


class TopicMapView(APIView):
    """Geographic coverage data for the choropleth map."""

    def get(self, request):
        query = request.query_params.get("q", "").strip()
        if not query:
            return Response({"error": "q parameter is required"}, status=400)
        articles = search_articles(query, timespan="7d", maxrecords=250)
        return Response({"query": query, "results": _country_breakdown(articles)})


class TopicTimelineView(APIView):
    """Daily volume + tone time series for a topic (from local snapshots)."""

    def get(self, request):
        query = request.query_params.get("q", "").strip()
        if not query:
            return Response({"error": "q parameter is required"}, status=400)
        days = int(request.query_params.get("days", 90))
        return Response(
            {"query": query, "results": selectors.sentiment_history(query.lower(), days)}
        )
