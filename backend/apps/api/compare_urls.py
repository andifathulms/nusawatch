from django.urls import path

from .compare_views import CompareView, TopicCompareView

urlpatterns = [
    path("", CompareView.as_view(), name="compare"),
    path("topics/", TopicCompareView.as_view(), name="compare-topics"),
]
