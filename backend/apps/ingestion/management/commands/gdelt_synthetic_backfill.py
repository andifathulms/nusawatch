"""Populate the database with realistic *synthetic* history so the UI has
timelines, source maps, comparisons, and active surges to show immediately —
without waiting days for live ingestion or needing BigQuery access.

All synthetic RawGDELTEvent rows use a reserved gdelt_event_id range
(>= SYNTHETIC_ID_BASE) so they can be cleanly removed with --clear and never
collide with real GLOBALEVENTIDs.

    python manage.py gdelt_synthetic_backfill --days 90
    python manage.py gdelt_synthetic_backfill --clear

This is a DEMO aid. Synthetic data is clearly bounded and idempotent; it does
not touch real ingested rows except by overwriting today's TopicSnapshot
aggregates for richer maps.
"""
from __future__ import annotations

import math
import random
from datetime import datetime, timedelta, timezone

from django.core.management.base import BaseCommand
from django.db import transaction

from apps.events.models import ArticleMention, RawGDELTEvent
from apps.snapshots.models import SurgeEvent, TopicSnapshot

SYNTHETIC_ID_BASE = 9_000_000_000  # reserved id range for synthetic events

# Per-topic demo profile: baseline daily volume + mean tone.
TOPIC_PROFILE = {
    "indonesia": (130, 1.2),
    "jakarta": (45, 0.4),
    "bali": (60, 2.6),
    "papua": (18, -1.8),
    "prabowo": (38, -0.6),
    "jokowi": (24, 0.3),
    "nusantara": (22, 0.9),
    "ikn": (20, 0.5),
    "ibu kota nusantara": (12, 0.6),
    "palm oil": (32, -2.2),
    "rupiah": (28, -0.9),
    "asean": (26, 1.3),
}

# Source-country mixes by topic flavour (weights, not counts).
ID_SOURCE_MIX = {
    "ID": 38, "US": 12, "AU": 9, "SG": 8, "MY": 7, "CN": 6,
    "JP": 5, "GB": 4, "IN": 3, "NL": 2, "AE": 2, "KR": 2,
}
GLOBAL_SOURCE_MIX = {
    "US": 20, "GB": 12, "IN": 10, "CN": 9, "ID": 8, "AU": 6,
    "FR": 5, "DE": 5, "SG": 5, "JP": 4, "BR": 3, "ZA": 3,
}
LANGUAGE_MIX = {"English": 64, "Chinese": 9, "Indonesian": 8, "Arabic": 6, "Spanish": 5, "Other": 8}
THEMES = [
    "ECON_STOCKMARKET", "EPU_POLICY", "ENV_DEFORESTATION", "LEADER",
    "TAX_FNCACT", "WB_INFRASTRUCTURE", "PROTEST", "DISASTER",
]
DOMAINS = [
    "reuters.com", "antaranews.com", "thejakartapost.com", "channelnewsasia.com",
    "scmp.com", "bloomberg.com", "abc.net.au", "bbc.com", "aljazeera.com",
]

# Countries given a synthetic RawGDELTEvent backfill (for Compare mode).
COMPARE_COUNTRIES = {
    "ID": 1.2, "MY": -0.7, "VN": 0.6, "TH": 0.1, "PH": -0.4, "SG": 1.8,
}

# IKN topics get synthetic ArticleMentions so framing/article-samples populate.
IKN_TOPICS = ["nusantara", "ikn", "ibu kota nusantara"]
# URL fragments carrying framing keywords (see analytics.framing.FRAMES).
FRAME_FRAGMENTS = [
    "investment-billion-infrastructure",
    "forest-deforestation-carbon",
    "government-policy-president",
    "flood-disaster-relief",
    "indigenous-community-rights",
    "construction-milestone-complete",
]
MENTION_LANGUAGES = ["English", "Indonesian", "Chinese", "Japanese", "Arabic"]
MENTION_COUNTRIES = ["Australia", "Singapore", "United States", "China", "Indonesia", "Japan"]

# Topics that get an active demo surge, with target ratio + primary country.
DEMO_SURGES = [
    ("rupiah", 3.4, "ID", -1.6),
    ("palm oil", 2.6, "MY", -2.4),
    ("papua", 4.1, "ID", -2.1),
    ("asean", 2.2, "SG", 1.1),
    ("prabowo", 2.9, "ID", -0.8),
]


def _weighted_counts(mix: dict[str, int], total: int) -> dict[str, int]:
    """Split `total` across keys proportional to weights (drops zero buckets)."""
    weight_sum = sum(mix.values())
    out = {}
    for key, weight in mix.items():
        n = round(total * weight / weight_sum)
        if n > 0:
            out[key] = n
    return out


class Command(BaseCommand):
    help = "Populate realistic synthetic history (snapshots, events, surges)."

    def add_arguments(self, parser):
        parser.add_argument("--days", type=int, default=90, help="Days of history.")
        parser.add_argument(
            "--clear",
            action="store_true",
            help="Remove previously generated synthetic data, then exit.",
        )
        parser.add_argument("--seed", type=int, default=42)

    def handle(self, *args, **options):
        if options["clear"]:
            return self._clear()

        rng = random.Random(options["seed"])
        days = options["days"]
        now = datetime.now(timezone.utc)

        snap_count = self._backfill_snapshots(rng, days, now)
        event_count = self._backfill_events(rng, now)
        mention_count = self._backfill_mentions(rng, now)
        surge_count = self._backfill_surges(now)

        self.stdout.write(
            self.style.SUCCESS(
                f"Synthetic backfill complete: {snap_count} snapshots, "
                f"{event_count} events, {mention_count} mentions, "
                f"{surge_count} active surges over {days} days."
            )
        )
        self.stdout.write(
            "Tip: the daily evaluate_surge_events task will retire these demo "
            "surges once it recomputes scores — re-run to refresh."
        )

    # -- builders -------------------------------------------------------------

    def _backfill_snapshots(self, rng, days, now) -> int:
        written = 0
        for topic, (base, mean_tone) in TOPIC_PROFILE.items():
            is_id_topic = topic not in ("asean",)  # asean skews more global
            mix = ID_SOURCE_MIX if is_id_topic else GLOBAL_SOURCE_MIX
            for offset in range(days):
                day = now - timedelta(days=offset)
                snapshot_dt = day.replace(hour=0, minute=0, second=0, microsecond=0)

                # volume: weekly seasonality + slow upward trend + noise + spikes
                progress = (days - offset) / days
                weekly = 1.0 + 0.18 * math.sin(offset / 7 * 2 * math.pi)
                trend = 1.0 + 0.25 * progress
                noise = rng.uniform(0.8, 1.2)
                spike = rng.uniform(1.8, 2.6) if rng.random() < 0.05 else 1.0
                count = max(1, int(base * weekly * trend * noise * spike))

                tone = mean_tone + 1.4 * math.sin(offset / 11) + rng.uniform(-1.2, 1.2)
                tone = round(max(-9.5, min(9.5, tone)), 2)

                payload = {
                    "article_count": count,
                    "avg_tone": tone,
                    "source_countries": _weighted_counts(mix, count),
                    "languages": _weighted_counts(LANGUAGE_MIX, count),
                    "top_themes": [
                        {"theme": t, "count": rng.randint(2, max(3, count // 4))}
                        for t in rng.sample(THEMES, 4)
                    ],
                    "top_domains": [
                        {"domain": d, "count": rng.randint(1, max(2, count // 6))}
                        for d in rng.sample(DOMAINS, 5)
                    ],
                    "surge_score": 0.0,
                }
                with transaction.atomic():
                    TopicSnapshot.objects.update_or_create(
                        topic_query=topic,
                        snapshot_date=snapshot_dt,
                        defaults=payload,
                    )
                written += 1
        self.stdout.write(f"  snapshots: {written}")
        return written

    def _backfill_events(self, rng, now) -> int:
        """Synthetic RawGDELTEvent rows over 30 days for Compare mode."""
        written = 0
        next_id = SYNTHETIC_ID_BASE
        for country, mean_tone in COMPARE_COUNTRIES.items():
            per_country = rng.randint(60, 140)
            for _ in range(per_country):
                day = (now - timedelta(days=rng.randint(0, 29))).date()
                tone = round(mean_tone + rng.uniform(-3, 3), 2)
                RawGDELTEvent.objects.update_or_create(
                    gdelt_event_id=next_id,
                    defaults={
                        "event_date": day,
                        "event_code": rng.choice(["043", "051", "036", "190", "010"]),
                        "action_geo_country": country,
                        "actor1_country": country,
                        "avg_tone": tone,
                        "num_mentions": rng.randint(3, 40),
                        "num_sources": rng.randint(1, 12),
                        "num_articles": rng.randint(1, 30),
                        "source_url": f"https://example.org/{country.lower()}/{next_id}",
                    },
                )
                next_id += 1
                written += 1
        self.stdout.write(f"  events: {written}")
        return written

    def _backfill_mentions(self, rng, now) -> int:
        """Synthetic ArticleMention rows for IKN topics (framing + samples)."""
        written = 0
        for topic in IKN_TOPICS:
            for i in range(40):
                seen = now - timedelta(days=rng.randint(0, 60), hours=rng.randint(0, 23))
                fragment = rng.choice(FRAME_FRAGMENTS)
                domain = rng.choice(DOMAINS)
                url = f"https://{domain}/ikn/{fragment}/{topic.replace(' ', '-')}-{i}"
                ArticleMention.objects.update_or_create(
                    article_url=url,
                    topic_query=topic,
                    defaults={
                        "article_date": seen,
                        "source_domain": domain,
                        "source_country": rng.choice(MENTION_COUNTRIES),
                        "language": rng.choice(MENTION_LANGUAGES),
                        "tone": round(rng.uniform(-4, 4), 2),
                        "themes": rng.sample(THEMES, 3),
                    },
                )
                written += 1
        self.stdout.write(f"  mentions: {written}")
        return written

    def _backfill_surges(self, now) -> int:
        written = 0
        for topic, ratio, country, tone in DEMO_SURGES:
            latest = (
                TopicSnapshot.objects.filter(topic_query=topic)
                .order_by("-snapshot_date")
                .first()
            )
            current = latest.article_count if latest else 50
            SurgeEvent.objects.update_or_create(
                topic_query=topic,
                is_active=True,
                defaults={
                    "detected_at": now - timedelta(minutes=random_minutes(topic)),
                    "baseline_volume": round(current / ratio, 1),
                    "current_volume": current,
                    "surge_ratio": ratio,
                    "primary_country": country,
                    "avg_tone": tone,
                    "is_active": True,
                },
            )
            # Reflect the surge on the topic's latest snapshot too.
            if latest:
                TopicSnapshot.objects.filter(pk=latest.pk).update(surge_score=ratio)
            written += 1
        self.stdout.write(f"  active surges: {written}")
        return written

    # -- teardown -------------------------------------------------------------

    def _clear(self):
        ev = RawGDELTEvent.objects.filter(gdelt_event_id__gte=SYNTHETIC_ID_BASE).delete()
        # Synthetic mentions carry the /ikn/ path marker.
        mentions = ArticleMention.objects.filter(
            topic_query__in=IKN_TOPICS, article_url__contains="/ikn/"
        ).delete()
        surges = SurgeEvent.objects.filter(
            topic_query__in=[t for t, *_ in DEMO_SURGES]
        ).delete()
        snaps = TopicSnapshot.objects.filter(
            topic_query__in=list(TOPIC_PROFILE.keys())
        ).delete()
        self.stdout.write(
            self.style.WARNING(
                f"Cleared synthetic data: events={ev[0]}, mentions={mentions[0]}, "
                f"surges={surges[0]}, snapshots={snaps[0]}."
            )
        )


def random_minutes(seed_text: str) -> int:
    """Deterministic-ish minutes-ago in [10, 300] from the topic name."""
    return 10 + (abs(hash(seed_text)) % 290)
