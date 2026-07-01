"""Country Compare endpoint — side-by-side media perception."""
from rest_framework.response import Response
from rest_framework.views import APIView

from . import selectors


class CompareView(APIView):
    """Compare two countries by ISO 3166-1 alpha-2 code.

    GET /api/compare/?a=ID&b=MY
    """

    def get(self, request):
        a = request.query_params.get("a", "").upper().strip()
        b = request.query_params.get("b", "").upper().strip()
        if not a or not b:
            return Response(
                {"error": "both a and b country codes are required"}, status=400
            )
        days = int(request.query_params.get("days", 30))
        return Response(
            {
                "a": selectors.country_summary(a, days),
                "b": selectors.country_summary(b, days),
                "days": days,
                "disclaimer": (
                    "Data sourced from GDELT Project. Aggregated signals only — "
                    "not a substitute for primary source verification."
                ),
            }
        )


class TopicCompareView(APIView):
    """Compare two topics/narratives side by side.

    GET /api/compare/topics/?a=palm+oil&b=rupiah
    """

    def get(self, request):
        a = request.query_params.get("a", "").strip().lower()
        b = request.query_params.get("b", "").strip().lower()
        if not a or not b:
            return Response({"error": "both a and b topics are required"}, status=400)
        days = int(request.query_params.get("days", 30))
        return Response(
            {
                "a": selectors.topic_compare(a, days),
                "b": selectors.topic_compare(b, days),
                "days": days,
                "disclaimer": (
                    "Data sourced from GDELT Project. Aggregated signals only — "
                    "not a substitute for primary source verification."
                ),
            }
        )
