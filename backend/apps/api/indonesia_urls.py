from django.urls import path

from .indonesia_views import (
    IndonesiaLanguageSentimentView,
    IndonesiaLanguagesView,
    IndonesiaOutletsView,
    IndonesiaSentimentHistoryView,
    IndonesiaSourcesView,
    IndonesiaMoversView,
    IndonesiaSummaryView,
    IndonesiaToneDistributionView,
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
    path("languages/", IndonesiaLanguagesView.as_view(), name="indonesia-languages"),
    path(
        "languages/sentiment/",
        IndonesiaLanguageSentimentView.as_view(),
        name="indonesia-language-sentiment",
    ),
    path("outlets/", IndonesiaOutletsView.as_view(), name="indonesia-outlets"),
    path(
        "tone/distribution/",
        IndonesiaToneDistributionView.as_view(),
        name="indonesia-tone-distribution",
    ),
    path("movers/", IndonesiaMoversView.as_view(), name="indonesia-movers"),
]
