from django.urls import path

from .pulse_views import (
    PulseExtremesView,
    PulseHeatmapView,
    PulseSurgeArticlesView,
    PulseSurgesView,
)

urlpatterns = [
    path("surges/", PulseSurgesView.as_view(), name="pulse-surges"),
    path(
        "surges/<int:pk>/articles/",
        PulseSurgeArticlesView.as_view(),
        name="pulse-surge-articles",
    ),
    path("heatmap/", PulseHeatmapView.as_view(), name="pulse-heatmap"),
    path("extremes/", PulseExtremesView.as_view(), name="pulse-extremes"),
]
