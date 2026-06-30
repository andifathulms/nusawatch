"""Cross-cutting endpoints: data freshness + the weekly digest."""
from rest_framework.response import Response
from rest_framework.views import APIView

from . import selectors


class FreshnessView(APIView):
    """Last-ingested timestamps so the UI can show how fresh each metric is."""

    def get(self, request):
        return Response(selectors.data_freshness())


class WeeklyDigestView(APIView):
    """Structured 'state of coverage this week' facts for the digest page."""

    def get(self, request):
        return Response(selectors.weekly_digest())
