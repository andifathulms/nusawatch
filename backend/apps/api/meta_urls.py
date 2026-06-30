from django.urls import path

from .meta_views import FreshnessView, WeeklyDigestView

urlpatterns = [
    path("freshness/", FreshnessView.as_view(), name="meta-freshness"),
    path("digest/weekly/", WeeklyDigestView.as_view(), name="meta-digest-weekly"),
]
