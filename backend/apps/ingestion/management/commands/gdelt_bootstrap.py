"""Bootstrap the NusaWatch database with historical GDELT data via BigQuery.

Usage:
    python manage.py gdelt_bootstrap
    python manage.py gdelt_bootstrap --query indonesia_events
"""
from django.core.management.base import BaseCommand

from apps.ingestion.tasks.bigquery import (
    check_bigquery_credentials,
    run_query_to_events,
)

BOOTSTRAP_QUERIES = {
    "indonesia_events": """
        SELECT *
        FROM `gdelt-bq.gdeltv2.events`
        WHERE (Actor1CountryCode = 'ID'
            OR Actor2CountryCode = 'ID'
            OR ActionGeo_CountryCode = 'ID')
          AND NumMentions >= 3
          AND SQLDATE >= 20200101
        ORDER BY SQLDATE DESC
        LIMIT 2000000
    """,
    "ikn_mentions": """
        SELECT *
        FROM `gdelt-bq.gdeltv2.gkg`
        WHERE (LOWER(Themes) LIKE '%nusantara%'
            OR LOWER(Locations) LIKE '%nusantara%'
            OR LOWER(V2Themes) LIKE '%ibu kota%')
          AND DATE >= '2022-01-01'
        ORDER BY DATE DESC
        LIMIT 500000
    """,
}


class Command(BaseCommand):
    help = "Bootstrap NusaWatch database with historical GDELT data via BigQuery"

    def add_arguments(self, parser):
        parser.add_argument(
            "--query",
            choices=list(BOOTSTRAP_QUERIES.keys()),
            help="Run only one named query (default: all).",
        )
        parser.add_argument(
            "--check",
            action="store_true",
            help="Only verify BigQuery credentials, then exit.",
        )

    def handle(self, *args, **options):
        # Pre-flight: verify credentials before touching BigQuery.
        ok, message = check_bigquery_credentials()
        if ok:
            self.stdout.write(self.style.SUCCESS(f"✓ {message}"))
        else:
            self.stderr.write(self.style.ERROR(f"✗ {message}"))
            self.stdout.write(
                "\nNo BigQuery access? Populate demo history instead with:\n"
                "  python manage.py gdelt_synthetic_backfill --days 90\n"
            )
            return

        if options.get("check"):
            return

        selected = (
            {options["query"]: BOOTSTRAP_QUERIES[options["query"]]}
            if options.get("query")
            else BOOTSTRAP_QUERIES
        )
        for name, query in selected.items():
            self.stdout.write(f"Running query: {name}")
            try:
                created, updated = run_query_to_events(query)
                self.stdout.write(
                    self.style.SUCCESS(
                        f"  Done: {name} — created={created}, updated={updated}"
                    )
                )
            except Exception as exc:  # noqa: BLE001
                self.stderr.write(self.style.ERROR(f"  Failed: {name} — {exc}"))
