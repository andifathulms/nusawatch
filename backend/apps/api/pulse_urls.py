from django.urls import path

from .pulse_views import PulseExtremesView, PulseHeatmapView, PulseSurgesView

urlpatterns = [
    path("surges/", PulseSurgesView.as_view(), name="pulse-surges"),
    path("heatmap/", PulseHeatmapView.as_view(), name="pulse-heatmap"),
    path("extremes/", PulseExtremesView.as_view(), name="pulse-extremes"),
]
