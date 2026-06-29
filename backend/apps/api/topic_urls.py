from django.urls import path

from .topic_views import TopicMapView, TopicSearchView, TopicTimelineView

urlpatterns = [
    path("search/", TopicSearchView.as_view(), name="topic-search"),
    path("map/", TopicMapView.as_view(), name="topic-map"),
    path("timeline/", TopicTimelineView.as_view(), name="topic-timeline"),
]
