"""Celery application for NusaWatch.

Beat schedule per PRD:
  - every 15 min: GDELT CSV ingestion (+ snapshot rebuild + surge detection)
  - daily 03:00 WIB: rebuild daily snapshots, evaluate surge events
  - weekly Sun 02:00 WIB: BigQuery historical gap-fill
"""
import os

from celery import Celery
from celery.schedules import crontab

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings.local")

app = Celery("nusawatch")
app.config_from_object("django.conf:settings", namespace="CELERY")
app.autodiscover_tasks()

app.conf.beat_schedule = {
    "gdelt-15min-ingestion": {
        "task": "apps.ingestion.tasks.gdelt_csv.ingest_gdelt_15min",
        "schedule": crontab(minute="*/15"),
    },
    "hourly-doc-article-sweep": {
        "task": "apps.ingestion.tasks.gdelt_doc_api.fetch_watched_topic_articles",
        "schedule": crontab(minute=5),  # once an hour, offset from ingestion
    },
    "daily-snapshot-rebuild": {
        "task": "apps.ingestion.tasks.gdelt_csv.sync_topic_snapshots",
        "schedule": crontab(hour=3, minute=0),  # 03:00 WIB
    },
    "daily-evaluate-surges": {
        "task": "apps.analytics.tasks.evaluate_surge_events",
        "schedule": crontab(hour=3, minute=5),
    },
    "weekly-bigquery-gapfill": {
        "task": "apps.ingestion.tasks.bigquery.bigquery_historical_pull",
        "schedule": crontab(day_of_week=0, hour=2, minute=0),  # Sun 02:00 WIB
    },
    "weekly-digest": {
        "task": "apps.api.tasks.send_weekly_digest",
        "schedule": crontab(day_of_week=1, hour=6, minute=0),  # Mon 06:00 WIB
    },
}


@app.task(bind=True)
def debug_task(self):
    print(f"Request: {self.request!r}")
