from django.urls import path

from .compare_views import CompareView

urlpatterns = [
    path("", CompareView.as_view(), name="compare"),
]
