"""Root URL configuration for NusaWatch."""
from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("api/indonesia/", include("apps.api.indonesia_urls")),
    path("api/ikn/", include("apps.api.ikn_urls")),
    path("api/pulse/", include("apps.api.pulse_urls")),
    path("api/topic/", include("apps.api.topic_urls")),
    path("api/compare/", include("apps.api.compare_urls")),
    path("api/meta/", include("apps.api.meta_urls")),
    path("admin/", admin.site.urls),
]
