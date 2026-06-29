"""Aggregated topic snapshots and surge events.

TopicSnapshot is a TimescaleDB hypertable on ``snapshot_date`` — see the
migration that runs ``create_hypertable``.
"""
from django.db import models

from apps.common.models import BaseModel


class TopicSnapshot(BaseModel):
    """Daily aggregate for one watched topic. Backed by a TimescaleDB hypertable."""

    topic_query = models.CharField(max_length=128, db_index=True)
    snapshot_date = models.DateTimeField(db_index=True)

    article_count = models.IntegerField(default=0)
    avg_tone = models.FloatField(null=True, blank=True)

    source_countries = models.JSONField(default=dict, blank=True)  # {country: count}
    languages = models.JSONField(default=dict, blank=True)  # {language: count}
    top_themes = models.JSONField(default=list, blank=True)  # [{theme, count}]
    top_domains = models.JSONField(default=list, blank=True)  # [{domain, count}]

    surge_score = models.FloatField(default=0.0)  # deviation from 7-day baseline

    class Meta:
        verbose_name = "Topic Snapshot"
        verbose_name_plural = "Topic Snapshots"
        ordering = ["-snapshot_date"]
        # Note: hypertables cannot use a single-column PK across the partition
        # key, so uniqueness is enforced on (topic_query, snapshot_date) instead.
        constraints = [
            models.UniqueConstraint(
                fields=["topic_query", "snapshot_date"],
                name="unique_topic_snapshot_per_day",
            ),
        ]
        indexes = [
            models.Index(fields=["topic_query", "snapshot_date"]),
        ]

    def __str__(self):
        return f"{self.topic_query} · {self.snapshot_date:%Y-%m-%d} · n={self.article_count}"


class SurgeEvent(BaseModel):
    """A detected 2x+ volume spike for a topic."""

    topic_query = models.CharField(max_length=128, db_index=True)
    detected_at = models.DateTimeField(db_index=True)

    baseline_volume = models.FloatField(default=0.0)
    current_volume = models.FloatField(default=0.0)
    surge_ratio = models.FloatField(default=0.0)

    primary_country = models.CharField(max_length=3, blank=True)
    avg_tone = models.FloatField(null=True, blank=True)

    is_active = models.BooleanField(default=True, db_index=True)

    class Meta:
        verbose_name = "Surge Event"
        verbose_name_plural = "Surge Events"
        ordering = ["-surge_ratio", "-detected_at"]

    def __str__(self):
        return f"{self.topic_query} · {self.surge_ratio:.1f}x · {'active' if self.is_active else 'resolved'}"
