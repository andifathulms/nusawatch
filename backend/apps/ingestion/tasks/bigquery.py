"""Historical bulk pulls from GDELT on Google BigQuery.

Used by the gdelt_bootstrap management command (one-time) and the weekly
gap-fill Celery task. Requires GOOGLE_APPLICATION_CREDENTIALS to point at a
service account JSON with BigQuery read access.
"""
from __future__ import annotations

import logging
from datetime import date, timedelta

from celery import shared_task

logger = logging.getLogger("apps.ingestion")


def _bigquery_client():
    # Imported lazily so the app boots without BigQuery deps in dev.
    from google.cloud import bigquery

    return bigquery.Client()


def run_query_to_events(sql: str) -> tuple[int, int]:
    """Execute a BigQuery SQL pull and upsert results into RawGDELTEvent."""
    from apps.events.models import RawGDELTEvent

    client = _bigquery_client()
    df = client.query(sql).to_dataframe()
    logger.info("[BigQuery] fetched rows=%s", len(df))

    created = updated = 0
    for _, r in df.iterrows():
        defaults = {
            "event_date": _coerce_date(r.get("SQLDATE")),
            "event_code": str(r.get("EventCode", ""))[:8],
            "actor1_name": str(r.get("Actor1Name", "") or "")[:255],
            "actor1_country": str(r.get("Actor1CountryCode", "") or "")[:3],
            "actor2_name": str(r.get("Actor2Name", "") or "")[:255],
            "actor2_country": str(r.get("Actor2CountryCode", "") or "")[:3],
            "action_geo_country": str(r.get("ActionGeo_CountryCode", "") or "")[:3],
            "action_geo_lat": _coerce_float(r.get("ActionGeo_Lat")),
            "action_geo_lon": _coerce_float(r.get("ActionGeo_Long")),
            "goldstein_scale": _coerce_float(r.get("GoldsteinScale")),
            "avg_tone": _coerce_float(r.get("AvgTone")),
            "num_mentions": _coerce_int(r.get("NumMentions")),
            "num_sources": _coerce_int(r.get("NumSources")),
            "num_articles": _coerce_int(r.get("NumArticles")),
            "source_url": str(r.get("SOURCEURL", "") or "")[:1000],
        }
        _, was_created = RawGDELTEvent.objects.update_or_create(
            gdelt_event_id=int(r["GLOBALEVENTID"]),
            defaults=defaults,
        )
        created += int(was_created)
        updated += int(not was_created)
    logger.info("[BigQuery] upserted created=%s updated=%s", created, updated)
    return created, updated


def _coerce_date(value):
    from datetime import datetime

    try:
        return datetime.strptime(str(int(value)), "%Y%m%d").date()
    except (TypeError, ValueError):
        return date.today()


def _coerce_float(value):
    try:
        return float(value)
    except (TypeError, ValueError):
        return None


def _coerce_int(value):
    try:
        return int(value)
    except (TypeError, ValueError):
        return 0


@shared_task
def bigquery_historical_pull(days: int = 7) -> dict:
    """Weekly gap-fill: pull the last N days of Indonesia events from BigQuery."""
    since = (date.today() - timedelta(days=days)).strftime("%Y%m%d")
    sql = f"""
        SELECT *
        FROM `gdelt-bq.gdeltv2.events`
        WHERE (Actor1CountryCode = 'ID'
            OR Actor2CountryCode = 'ID'
            OR ActionGeo_CountryCode = 'ID')
          AND NumMentions >= 3
          AND SQLDATE >= {since}
    """
    try:
        created, updated = run_query_to_events(sql)
        return {"created": created, "updated": updated}
    except Exception as exc:  # noqa: BLE001
        logger.error("[BigQuery] gap-fill failed: %s", exc)
        return {"error": str(exc)}
