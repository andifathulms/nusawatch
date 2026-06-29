"""Raw GDELT event and article-level mention models."""
from django.contrib.postgres.fields import ArrayField
from django.db import models

from apps.common.models import BaseModel


class RawGDELTEvent(BaseModel):
    """A single GDELT 2.0 Event row, filtered + deduplicated on ingest.

    Natural key is ``gdelt_event_id`` (GLOBALEVENTID) — upserts use this.
    """

    gdelt_event_id = models.BigIntegerField(unique=True, db_index=True)
    event_date = models.DateField(db_index=True)
    event_code = models.CharField(max_length=8, blank=True)  # CAMEO code
    event_description = models.CharField(max_length=255, blank=True)

    actor1_name = models.CharField(max_length=255, blank=True)
    actor1_country = models.CharField(max_length=3, blank=True, db_index=True)
    actor1_type = models.CharField(max_length=64, blank=True)

    actor2_name = models.CharField(max_length=255, blank=True)
    actor2_country = models.CharField(max_length=3, blank=True, db_index=True)
    actor2_type = models.CharField(max_length=64, blank=True)

    action_geo_country = models.CharField(max_length=3, blank=True, db_index=True)
    action_geo_city = models.CharField(max_length=255, blank=True)
    action_geo_lat = models.FloatField(null=True, blank=True)
    action_geo_lon = models.FloatField(null=True, blank=True)

    goldstein_scale = models.FloatField(null=True, blank=True)  # -10..+10
    avg_tone = models.FloatField(null=True, blank=True, db_index=True)  # sentiment
    num_mentions = models.IntegerField(default=0)
    num_sources = models.IntegerField(default=0)
    num_articles = models.IntegerField(default=0)

    source_url = models.URLField(max_length=1000, blank=True)
    ingested_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "Raw GDELT Event"
        verbose_name_plural = "Raw GDELT Events"
        ordering = ["-event_date"]
        indexes = [
            models.Index(fields=["event_date", "action_geo_country"]),
        ]

    def __str__(self):
        return f"{self.gdelt_event_id} · {self.event_date} · {self.action_geo_country}"


class ArticleMention(BaseModel):
    """Article-level mention, typically surfaced via DOC 2.0 API searches."""

    gdelt_event = models.ForeignKey(
        RawGDELTEvent,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="mentions",
    )
    article_url = models.URLField(max_length=1000)
    article_date = models.DateTimeField(db_index=True)
    source_domain = models.CharField(max_length=255, blank=True, db_index=True)
    source_country = models.CharField(max_length=64, blank=True, db_index=True)
    language = models.CharField(max_length=64, blank=True, db_index=True)
    tone = models.FloatField(null=True, blank=True)

    themes = ArrayField(models.CharField(max_length=128), default=list, blank=True)
    locations = ArrayField(models.CharField(max_length=128), default=list, blank=True)
    persons = ArrayField(models.CharField(max_length=128), default=list, blank=True)
    organizations = ArrayField(models.CharField(max_length=128), default=list, blank=True)

    topic_query = models.CharField(max_length=128, blank=True, db_index=True)
    ingested_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "Article Mention"
        verbose_name_plural = "Article Mentions"
        ordering = ["-article_date"]
        constraints = [
            models.UniqueConstraint(
                fields=["article_url", "topic_query"],
                name="unique_article_per_topic",
            ),
        ]

    def __str__(self):
        return f"{self.source_domain} · {self.article_date:%Y-%m-%d}"
