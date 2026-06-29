from django.urls import path

from .ikn_views import (
    IKNArticlesView,
    IKNFramingView,
    IKNSentimentHistoryView,
    IKNSummaryView,
)

urlpatterns = [
    path("summary/", IKNSummaryView.as_view(), name="ikn-summary"),
    path("sentiment/history/", IKNSentimentHistoryView.as_view(), name="ikn-sentiment-history"),
    path("framing/", IKNFramingView.as_view(), name="ikn-framing"),
    path("articles/", IKNArticlesView.as_view(), name="ikn-articles"),
]
