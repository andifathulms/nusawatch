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
        # TimescaleDB requires every unique index (including the primary key) to
        # contain the partitioning column. Fold snapshot_date into the PK before
        # converting to a hypertable. `id` stays auto-increment and unique.
        migrations.RunSQL(
            sql=(
                "ALTER TABLE snapshots_topicsnapshot "
                "DROP CONSTRAINT snapshots_topicsnapshot_pkey; "
                "ALTER TABLE snapshots_topicsnapshot "
                "ADD PRIMARY KEY (id, snapshot_date);"
            ),
            reverse_sql=(
                "ALTER TABLE snapshots_topicsnapshot "
                "DROP CONSTRAINT snapshots_topicsnapshot_pkey; "
                "ALTER TABLE snapshots_topicsnapshot "
                "ADD PRIMARY KEY (id);"
            ),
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
