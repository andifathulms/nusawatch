from django.urls import path

from .indonesia_views import (
    IndonesiaSentimentHistoryView,
    IndonesiaSourcesView,
    IndonesiaSummaryView,
    IndonesiaTopicsView,
)

urlpatterns = [
    path("summary/", IndonesiaSummaryView.as_view(), name="indonesia-summary"),
    path(
        "sentiment/history/",
        IndonesiaSentimentHistoryView.as_view(),
        name="indonesia-sentiment-history",
    ),
    path("sources/", IndonesiaSourcesView.as_view(), name="indonesia-sources"),
    path("topics/", IndonesiaTopicsView.as_view(), name="indonesia-topics"),
]
