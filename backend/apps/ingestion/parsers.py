"""GDELT 2.0 Event CSV parsing → model dicts.

GDELT 2.0 Event export files are tab-separated with no header row. Column
positions follow the GDELT 2.0 Event codebook:
http://data.gdeltproject.org/documentation/GDELT-Event_Codebook-V2.0.pdf

The CLAUDE.md key-column list is a simplified sketch; the indices below are the
authoritative GDELT 2.0 export positions used for parsing.
"""
from __future__ import annotations

import logging
from datetime import date, datetime

logger = logging.getLogger("apps.ingestion")

# Authoritative GDELT 2.0 Event export column indices (0-based).
COL = {
    "GLOBALEVENTID": 0,
    "SQLDATE": 1,
    "Actor1Name": 6,
    "Actor1CountryCode": 7,
    "Actor1Type1Code": 12,
    "Actor2Name": 16,
    "Actor2CountryCode": 17,
    "Actor2Type1Code": 22,
    "EventCode": 26,
    "QuadClass": 29,
    "GoldsteinScale": 30,
    "NumMentions": 31,
    "NumSources": 32,
    "NumArticles": 33,
    "AvgTone": 34,
    "ActionGeo_FullName": 52,
    "ActionGeo_CountryCode": 53,
    "ActionGeo_Lat": 56,
    "ActionGeo_Long": 57,
    "DATEADDED": 59,
    "SOURCEURL": 60,
}

NUM_COLUMNS = 61

# Topics we always keep regardless of country (see CLAUDE.md).
WATCHED_TOPICS = [
    "indonesia", "nusantara", "ibu kota nusantara", "ikn",
    "jakarta", "prabowo", "jokowi", "bali", "papua",
    "palm oil", "rupiah", "asean",
]

# Minimum mentions to keep a row (noise filter).
MIN_MENTIONS = 3
INDONESIA = "ID"


def _to_float(value: str):
    try:
        return float(value)
    except (TypeError, ValueError):
        return None


def _to_int(value: str, default: int = 0) -> int:
    try:
        return int(float(value))
    except (TypeError, ValueError):
        return default


def _parse_sqldate(value: str) -> date | None:
    try:
        return datetime.strptime(value.strip(), "%Y%m%d").date()
    except (TypeError, ValueError):
        return None


def parse_row(fields: list[str]) -> dict | None:
    """Convert one tab-split GDELT row into a RawGDELTEvent dict, or None."""
    if len(fields) < NUM_COLUMNS:
        return None

    gid = _to_int(fields[COL["GLOBALEVENTID"]], default=-1)
    if gid < 0:
        return None

    event_date = _parse_sqldate(fields[COL["SQLDATE"]])
    if event_date is None:
        return None

    source_url = fields[COL["SOURCEURL"]].strip()

    return {
        "gdelt_event_id": gid,
        "event_date": event_date,
        "event_code": fields[COL["EventCode"]].strip()[:8],
        "actor1_name": fields[COL["Actor1Name"]].strip()[:255],
        "actor1_country": fields[COL["Actor1CountryCode"]].strip()[:3],
        "actor1_type": fields[COL["Actor1Type1Code"]].strip()[:64],
        "actor2_name": fields[COL["Actor2Name"]].strip()[:255],
        "actor2_country": fields[COL["Actor2CountryCode"]].strip()[:3],
        "actor2_type": fields[COL["Actor2Type1Code"]].strip()[:64],
        "action_geo_country": fields[COL["ActionGeo_CountryCode"]].strip()[:3],
        "action_geo_city": fields[COL["ActionGeo_FullName"]].strip()[:255],
        "action_geo_lat": _to_float(fields[COL["ActionGeo_Lat"]]),
        "action_geo_lon": _to_float(fields[COL["ActionGeo_Long"]]),
        "goldstein_scale": _to_float(fields[COL["GoldsteinScale"]]),
        "avg_tone": _to_float(fields[COL["AvgTone"]]),
        "num_mentions": _to_int(fields[COL["NumMentions"]]),
        "num_sources": _to_int(fields[COL["NumSources"]]),
        "num_articles": _to_int(fields[COL["NumArticles"]]),
        "source_url": source_url[:1000],
    }


def is_relevant(row: dict) -> bool:
    """Keep a row if it matches ANY of the CLAUDE.md ingest inclusion rules:

      - ActionGeo_CountryCode == 'ID', OR
      - Actor1/Actor2 CountryCode == 'ID', OR
      - num_mentions >= 3 (high-signal global events / noise filter), OR
      - any watched topic keyword in source_url / actor names

    These are independent OR clauses, not a single AND gate. Live GDELT 2.0
    export files report NumMentions ≈ 1 for fresh events (mentions accumulate in
    later 15-minute windows), so gating Indonesia/keyword rows on mentions >= 3
    would discard nearly all live data before it can ever be updated.
    """
    if INDONESIA in (
        row["action_geo_country"],
        row["actor1_country"],
        row["actor2_country"],
    ):
        return True

    if row["num_mentions"] >= MIN_MENTIONS:
        return True

    haystack = " ".join(
        [row["source_url"], row["actor1_name"], row["actor2_name"]]
    ).lower()
    return any(topic in haystack for topic in WATCHED_TOPICS)


def parse_csv_text(text: str) -> list[dict]:
    """Parse raw decoded CSV text into a list of relevant RawGDELTEvent dicts."""
    rows: list[dict] = []
    for line in text.splitlines():
        if not line.strip():
            continue
        parsed = parse_row(line.split("\t"))
        if parsed and is_relevant(parsed):
            rows.append(parsed)
    return rows


def matched_topics(row: dict) -> list[str]:
    """Return the watched topics this row matches (for snapshot attribution)."""
    haystack = " ".join(
        [row["source_url"], row["actor1_name"], row["actor2_name"]]
    ).lower()
    matches = [t for t in WATCHED_TOPICS if t in haystack]
    if INDONESIA in (
        row["action_geo_country"],
        row["actor1_country"],
        row["actor2_country"],
    ):
        if "indonesia" not in matches:
            matches.append("indonesia")
    return matches
