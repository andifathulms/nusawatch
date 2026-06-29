import django.contrib.postgres.fields
import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):

    initial = True

    dependencies = []

    operations = [
        migrations.CreateModel(
            name="RawGDELTEvent",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("gdelt_event_id", models.BigIntegerField(db_index=True, unique=True)),
                ("event_date", models.DateField(db_index=True)),
                ("event_code", models.CharField(blank=True, max_length=8)),
                ("event_description", models.CharField(blank=True, max_length=255)),
                ("actor1_name", models.CharField(blank=True, max_length=255)),
                ("actor1_country", models.CharField(blank=True, db_index=True, max_length=3)),
                ("actor1_type", models.CharField(blank=True, max_length=64)),
                ("actor2_name", models.CharField(blank=True, max_length=255)),
                ("actor2_country", models.CharField(blank=True, db_index=True, max_length=3)),
                ("actor2_type", models.CharField(blank=True, max_length=64)),
                ("action_geo_country", models.CharField(blank=True, db_index=True, max_length=3)),
                ("action_geo_city", models.CharField(blank=True, max_length=255)),
                ("action_geo_lat", models.FloatField(blank=True, null=True)),
                ("action_geo_lon", models.FloatField(blank=True, null=True)),
                ("goldstein_scale", models.FloatField(blank=True, null=True)),
                ("avg_tone", models.FloatField(blank=True, db_index=True, null=True)),
                ("num_mentions", models.IntegerField(default=0)),
                ("num_sources", models.IntegerField(default=0)),
                ("num_articles", models.IntegerField(default=0)),
                ("source_url", models.URLField(blank=True, max_length=1000)),
                ("ingested_at", models.DateTimeField(auto_now_add=True)),
            ],
            options={
                "verbose_name": "Raw GDELT Event",
                "verbose_name_plural": "Raw GDELT Events",
                "ordering": ["-event_date"],
            },
        ),
        migrations.CreateModel(
            name="ArticleMention",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("article_url", models.URLField(max_length=1000)),
                ("article_date", models.DateTimeField(db_index=True)),
                ("source_domain", models.CharField(blank=True, db_index=True, max_length=255)),
                ("source_country", models.CharField(blank=True, db_index=True, max_length=64)),
                ("language", models.CharField(blank=True, db_index=True, max_length=64)),
                ("tone", models.FloatField(blank=True, null=True)),
                ("themes", django.contrib.postgres.fields.ArrayField(base_field=models.CharField(max_length=128), blank=True, default=list, size=None)),
                ("locations", django.contrib.postgres.fields.ArrayField(base_field=models.CharField(max_length=128), blank=True, default=list, size=None)),
                ("persons", django.contrib.postgres.fields.ArrayField(base_field=models.CharField(max_length=128), blank=True, default=list, size=None)),
                ("organizations", django.contrib.postgres.fields.ArrayField(base_field=models.CharField(max_length=128), blank=True, default=list, size=None)),
                ("topic_query", models.CharField(blank=True, db_index=True, max_length=128)),
                ("ingested_at", models.DateTimeField(auto_now_add=True)),
                ("gdelt_event", models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name="mentions", to="events.rawgdeltevent")),
            ],
            options={
                "verbose_name": "Article Mention",
                "verbose_name_plural": "Article Mentions",
                "ordering": ["-article_date"],
            },
        ),
        migrations.AddIndex(
            model_name="rawgdeltevent",
            index=models.Index(fields=["event_date", "action_geo_country"], name="events_rawg_event_d_idx"),
        ),
        migrations.AddConstraint(
            model_name="articlemention",
            constraint=models.UniqueConstraint(fields=("article_url", "topic_query"), name="unique_article_per_topic"),
        ),
    ]
