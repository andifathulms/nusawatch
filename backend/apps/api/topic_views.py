"""NarrativeMap endpoints — free-text topic intelligence.

Search proxies the GDELT DOC 2.0 API (backend-side) and blends in local
TopicSnapshot data when the term is a watched topic.
"""
from collections import Counter

from rest_framework.response import Response
from rest_framework.views import APIView

from apps.ingestion.tasks.gdelt_doc_api import search_articles

from . import selectors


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
