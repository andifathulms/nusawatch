from django.contrib import admin

from .models import ArticleMention, RawGDELTEvent


@admin.register(RawGDELTEvent)
class RawGDELTEventAdmin(admin.ModelAdmin):
    list_display = (
        "gdelt_event_id",
        "event_date",
        "event_code",
        "action_geo_country",
        "avg_tone",
        "num_mentions",
        "num_sources",
    )
    list_filter = ("action_geo_country", "event_date")
    search_fields = (
        "gdelt_event_id",
        "event_code",
        "actor1_name",
        "actor2_name",
        "action_geo_city",
        "source_url",
    )
    date_hierarchy = "event_date"
    ordering = ("-event_date",)


@admin.register(ArticleMention)
class ArticleMentionAdmin(admin.ModelAdmin):
    list_display = (
        "source_domain",
        "article_date",
        "source_country",
        "language",
        "tone",
        "topic_query",
    )
    list_filter = ("language", "source_country", "topic_query")
    search_fields = ("article_url", "source_domain", "topic_query")
    date_hierarchy = "article_date"
    ordering = ("-article_date",)
