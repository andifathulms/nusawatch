from django.db import migrations


class Migration(migrations.Migration):
    """Convert TopicSnapshot into a TimescaleDB hypertable on snapshot_date.

    Requires the timescaledb extension (provided by the timescale/timescaledb
    image). ``migrate_data => TRUE`` lets this run even if rows already exist.
    """

    dependencies = [
        ("snapshots", "0001_initial"),
    ]

    operations = [
        migrations.RunSQL(
            sql="CREATE EXTENSION IF NOT EXISTS timescaledb;",
            reverse_sql=migrations.RunSQL.noop,
        ),
        migrations.RunSQL(
            sql=(
                "SELECT create_hypertable("
                "'snapshots_topicsnapshot', 'snapshot_date', "
                "migrate_data => TRUE, if_not_exists => TRUE);"
            ),
            reverse_sql="SELECT 1;",
        ),
    ]
