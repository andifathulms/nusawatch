"""Historical bulk pulls from GDELT on Google BigQuery.

Used by the gdelt_bootstrap management command (one-time) and the weekly
gap-fill Celery task. Requires GOOGLE_APPLICATION_CREDENTIALS to point at a
service account JSON with BigQuery read access.
"""
from __future__ import annotations

import logging
import os
from datetime import date, timedelta

from celery import shared_task

logger = logging.getLogger("apps.ingestion")


class BigQueryCredentialError(RuntimeError):
    """Raised when BigQuery credentials are missing or unusable."""


def check_bigquery_credentials() -> tuple[bool, str]:
    """Verify BigQuery is usable before attempting a query.

    Returns (ok, message). Checks, in order: the google-cloud-bigquery package
    is importable, GOOGLE_APPLICATION_CREDENTIALS is set and points at a real
    file, and a client can be constructed. Never raises — callers decide how to
    react (the bootstrap command prints guidance and exits cleanly).
    """
    try:
        from google.cloud import bigquery  # noqa: F401
    except ImportError:
        return False, (
            "google-cloud-bigquery is not installed. Add it to requirements.txt "
            "and rebuild the backend image."
        )

    cred_path = os.environ.get("GOOGLE_APPLICATION_CREDENTIALS", "")
    if not cred_path:
        return False, (
            "GOOGLE_APPLICATION_CREDENTIALS is not set. Point it at a GCP service "
            "account JSON with BigQuery read access (mounted under secrets/)."
        )
    if not os.path.isfile(cred_path):
        return False, (
            f"GOOGLE_APPLICATION_CREDENTIALS={cred_path} does not exist. "
            "Place the service account JSON there (see docker-compose secrets volume)."
        )

    project = os.environ.get("BIGQUERY_PROJECT_ID", "")
    try:
        from google.cloud import bigquery

        bigquery.Client(project=project or None)
    except Exception as exc:  # noqa: BLE001
        return False, f"Could not initialise the BigQuery client: {exc}"

    return True, f"BigQuery credentials OK (project={project or 'from-credentials'})."


def _bigquery_client():
    # Imported lazily so the app boots without BigQuery deps in dev.
    from google.cloud import bigquery

    ok, message = check_bigquery_credentials()
    if not ok:
        raise BigQueryCredentialError(message)
    return bigquery.Client(project=os.environ.get("BIGQUERY_PROJECT_ID") or None)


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
