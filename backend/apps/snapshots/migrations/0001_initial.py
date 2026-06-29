from django.db import migrations, models


class Migration(migrations.Migration):

    initial = True

    dependencies = []

    operations = [
        migrations.CreateModel(
            name="TopicSnapshot",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("topic_query", models.CharField(db_index=True, max_length=128)),
                ("snapshot_date", models.DateTimeField(db_index=True)),
                ("article_count", models.IntegerField(default=0)),
                ("avg_tone", models.FloatField(blank=True, null=True)),
                ("source_countries", models.JSONField(blank=True, default=dict)),
                ("languages", models.JSONField(blank=True, default=dict)),
                ("top_themes", models.JSONField(blank=True, default=list)),
                ("top_domains", models.JSONField(blank=True, default=list)),
                ("surge_score", models.FloatField(default=0.0)),
            ],
            options={
                "verbose_name": "Topic Snapshot",
                "verbose_name_plural": "Topic Snapshots",
                "ordering": ["-snapshot_date"],
            },
        ),
        migrations.CreateModel(
            name="SurgeEvent",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("topic_query", models.CharField(db_index=True, max_length=128)),
                ("detected_at", models.DateTimeField(db_index=True)),
                ("baseline_volume", models.FloatField(default=0.0)),
                ("current_volume", models.FloatField(default=0.0)),
                ("surge_ratio", models.FloatField(default=0.0)),
                ("primary_country", models.CharField(blank=True, max_length=3)),
                ("avg_tone", models.FloatField(blank=True, null=True)),
                ("is_active", models.BooleanField(db_index=True, default=True)),
            ],
            options={
                "verbose_name": "Surge Event",
                "verbose_name_plural": "Surge Events",
                "ordering": ["-surge_ratio", "-detected_at"],
            },
        ),
        migrations.AddIndex(
            model_name="topicsnapshot",
            index=models.Index(fields=["topic_query", "snapshot_date"], name="snap_topic_date_idx"),
        ),
        migrations.AddConstraint(
            model_name="topicsnapshot",
            constraint=models.UniqueConstraint(fields=("topic_query", "snapshot_date"), name="unique_topic_snapshot_per_day"),
        ),
    ]
