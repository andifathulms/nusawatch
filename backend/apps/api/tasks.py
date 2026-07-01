"""Scheduled reporting tasks."""
from __future__ import annotations

import logging

from celery import shared_task
from django.conf import settings

from . import selectors

logger = logging.getLogger("apps.api")


def _fmt_tone(v) -> str:
    if v is None:
        return "—"
    return f"{'+' if v >= 0 else ''}{round(v, 1)}"


def compose_weekly_digest_text(d: dict) -> str:
    """Human-readable weekly digest from the structured facts."""
    h = d["headline"]
    change = h["volume_change_pct"]
    change_str = "—" if change is None else f"{'+' if change > 0 else ''}{change}%"
    lines = [
        "NusaWatch — Weekly Digest",
        "",
        f"7-day tone: {_fmt_tone(h['tone_7d'])}  |  Articles: {h['articles_7d']:,}"
        f"  |  Volume {h['volume_trend'] or '—'} ({change_str})"
        f"  |  Active surges: {h['active_surges']}",
        "",
        "Accelerating: "
        + (
            ", ".join(f"{m['topic']} ({m['change_pct']:+}%)" for m in d["accelerating"])
            or "none"
        ),
        "Cooling: "
        + (
            ", ".join(f"{m['topic']} ({m['change_pct']:+}%)" for m in d["cooling"])
            or "none"
        ),
    ]
    mp, mn = d.get("most_positive_topic"), d.get("most_negative_topic")
    if mp:
        lines.append(f"Most positive topic: {mp['topic']} ({_fmt_tone(mp['avg_tone'])})")
    if mn:
        lines.append(f"Most negative topic: {mn['topic']} ({_fmt_tone(mn['avg_tone'])})")
    lines += [
        "",
        "Data from GDELT. Aggregated signals only — not a substitute for primary "
        "source verification.",
    ]
    return "\n".join(lines)


@shared_task
def send_weekly_digest() -> dict:
    """Compose the weekly digest and deliver it.

    Always logs the digest. Additionally emails it when both DIGEST_RECIPIENTS
    and an email backend are configured (kept optional so the task is safe to
    schedule without SMTP set up).
    """
    digest = selectors.weekly_digest()
    body = compose_weekly_digest_text(digest)
    logger.info("[Weekly Digest]\n%s", body)

    recipients = getattr(settings, "DIGEST_RECIPIENTS", None) or []
    delivered = False
    if recipients and getattr(settings, "EMAIL_BACKEND", None):
        try:
            from django.core.mail import send_mail

            send_mail(
                subject="NusaWatch — Weekly Digest",
                message=body,
                from_email=getattr(settings, "DEFAULT_FROM_EMAIL", "digest@nusawatch"),
                recipient_list=recipients,
                fail_silently=True,
            )
            delivered = True
        except Exception as exc:  # pragma: no cover - defensive
            logger.warning("[Weekly Digest] email delivery failed: %s", exc)

    return {"delivered": delivered, "recipients": len(recipients), "chars": len(body)}
