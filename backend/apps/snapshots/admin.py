from django.contrib import admin

from .models import SurgeEvent, TopicSnapshot


@admin.register(TopicSnapshot)
class TopicSnapshotAdmin(admin.ModelAdmin):
    list_display = (
        "topic_query",
        "snapshot_date",
        "article_count",
        "avg_tone",
        "surge_score",
    )
    list_filter = ("topic_query",)
    search_fields = ("topic_query",)
    date_hierarchy = "snapshot_date"
    ordering = ("-snapshot_date",)


@admin.register(SurgeEvent)
class SurgeEventAdmin(admin.ModelAdmin):
    list_display = (
        "topic_query",
        "detected_at",
        "surge_ratio",
        "current_volume",
        "baseline_volume",
        "primary_country",
        "is_active",
    )
    list_filter = ("is_active", "primary_country")
    search_fields = ("topic_query",)
    date_hierarchy = "detected_at"
    ordering = ("-surge_ratio", "-detected_at")
