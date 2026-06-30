"""Ingestion Celery tasks.

Import every task module here so Celery's autodiscover (which imports the
app's ``tasks`` package) registers all of them with the worker — otherwise a
module only registers if something else happens to import it at startup, and
beat-scheduled tasks like bigquery_historical_pull would fail as unregistered.
"""
from .bigquery import bigquery_historical_pull
from .gdelt_csv import (
    ingest_gdelt_15min,
    rebuild_topic_snapshots,
    sync_topic_snapshots,
)
from .gdelt_doc_api import fetch_topic_articles, fetch_watched_topic_articles

__all__ = [
    "ingest_gdelt_15min",
    "rebuild_topic_snapshots",
    "sync_topic_snapshots",
    "fetch_topic_articles",
    "fetch_watched_topic_articles",
    "bigquery_historical_pull",
]
