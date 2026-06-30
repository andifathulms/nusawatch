"""DRF serializers for NusaWatch API.

Tone scores are always serialized as floats; the frontend handles color coding.
"""
from rest_framework import serializers

from apps.events.models import ArticleMention, RawGDELTEvent
from apps.snapshots.models import SurgeEvent, TopicSnapshot


class TopicSnapshotSerializer(serializers.ModelSerializer):
    class Meta:
        model = TopicSnapshot
        fields = [
            "topic_query",
            "snapshot_date",
            "article_count",
            "avg_tone",
            "source_countries",
            "languages",
            "top_themes",
            "top_domains",
            "surge_score",
        ]


class SurgeEventSerializer(serializers.ModelSerializer):
    class Meta:
        model = SurgeEvent
        fields = [
            "id",
            "topic_query",
            "detected_at",
            "baseline_volume",
            "current_volume",
            "surge_ratio",
            "primary_country",
            "avg_tone",
            "is_active",
        ]


class ArticleMentionSerializer(serializers.ModelSerializer):
    class Meta:
        model = ArticleMention
        fields = [
            "article_url",
            "article_date",
            "source_domain",
            "source_country",
            "language",
            "tone",
            "topic_query",
        ]


class RawEventSerializer(serializers.ModelSerializer):
    class Meta:
        model = RawGDELTEvent
        fields = [
            "gdelt_event_id",
            "event_date",
            "event_code",
            "action_geo_country",
            "avg_tone",
            "num_mentions",
            "num_articles",
            "source_url",
        ]


class TimeSeriesPointSerializer(serializers.Serializer):
    date = serializers.DateField()
    article_count = serializers.IntegerField()
    avg_tone = serializers.FloatField(allow_null=True)


class SourceCountrySerializer(serializers.Serializer):
    country = serializers.CharField()
    count = serializers.IntegerField()
