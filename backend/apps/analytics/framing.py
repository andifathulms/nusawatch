"""Keyword-based framing classifier (v1).

Categorizes article text into IKN/topic coverage frames. Upgrade to an ML
classifier in Phase 5 — do not before then (key decision).
"""
from __future__ import annotations

FRAMES = {
    "investment": ["invest", "project", "billion", "infrastructure", "development", "contract"],
    "environment": ["deforestation", "forest", "carbon", "emission", "wildlife", "biodiversity"],
    "political": ["government", "policy", "opposition", "president", "parliament", "corruption"],
    "disaster": ["flood", "earthquake", "eruption", "tsunami", "disaster", "relief"],
    "indigenous": ["indigenous", "tribal", "community", "displacement", "rights"],
    "progress": ["complete", "launch", "open", "milestone", "construction", "ready"],
}


def classify_frame(text: str) -> str:
    """Return the dominant frame for article text, or 'other' if no match."""
    scores = {frame: 0 for frame in FRAMES}
    text_lower = (text or "").lower()
    for frame, keywords in FRAMES.items():
        scores[frame] = sum(1 for kw in keywords if kw in text_lower)
    top = max(scores, key=scores.get)
    return top if scores[top] > 0 else "other"


def frame_breakdown(texts: list[str]) -> dict[str, int]:
    """Count frames across a list of texts. Returns {frame: count}."""
    counts = {frame: 0 for frame in FRAMES}
    counts["other"] = 0
    for text in texts:
        counts[classify_frame(text)] += 1
    return counts
