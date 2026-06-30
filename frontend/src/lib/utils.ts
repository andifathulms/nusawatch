/** Shared formatting + color helpers (Signal Dark). */

/** Tailwind text color class for a tone score. Mirrors ToneScore. */
export function getToneColor(v: number): string {
  if (v >= 3) return "text-pulse-green";
  if (v >= 0) return "text-alert-amber";
  if (v >= -3) return "text-orange-400";
  return "text-danger-red";
}

/** Round a tone to 1 decimal with explicit sign, per data-quality rules. */
export function formatTone(v: number | null | undefined): string {
  if (v === null || v === undefined) return "—";
  const rounded = Math.round(v * 10) / 10;
  return `${rounded >= 0 ? "+" : ""}${rounded.toFixed(1)}`;
}

/** Position (0–100%) of the sentiment dot on a -10..+10 track. */
export function sentimentDotPosition(v: number): number {
  const clamped = Math.max(-10, Math.min(10, v));
  return ((clamped + 10) / 20) * 100;
}

export function formatNumber(n: number | null | undefined): string {
  if (n === null || n === undefined) return "—";
  return new Intl.NumberFormat("en-US").format(n);
}

export function formatSurge(ratio: number): string {
  return `${ratio.toFixed(1)}x`;
}

/** ISO country code → flag emoji. */
export function countryFlag(code: string): string {
  if (!code || code.length !== 2) return "🏳️";
  const base = 0x1f1e6;
  const chars = code
    .toUpperCase()
    .split("")
    .map((c) => base + (c.charCodeAt(0) - 65));
  return String.fromCodePoint(...chars);
}

/** All times displayed in WIB (UTC+7) per data-quality rules. */
export const TIMEZONE_LABEL = "WIB (UTC+7)";

/** Topic string → URL slug for /topic/<slug>. Server- and client-safe. */
export function topicSlug(topic: string): string {
  return encodeURIComponent(topic.toLowerCase().trim().replace(/\s+/g, "-"));
}

/** Compact relative-time parts from an ISO timestamp (e.g. {n:12, unit:"m"}).
 *  Returns null for missing/invalid input. Unit is language-agnostic. */
export function relativeTimeParts(
  iso: string | null | undefined,
): { n: number; unit: "now" | "m" | "h" | "d" } | null {
  if (!iso) return null;
  const ts = new Date(iso).getTime();
  if (Number.isNaN(ts)) return null;
  const mins = Math.floor((Date.now() - ts) / 60000);
  if (mins <= 0) return { n: 0, unit: "now" };
  if (mins < 60) return { n: mins, unit: "m" };
  const hours = Math.floor(mins / 60);
  if (hours < 24) return { n: hours, unit: "h" };
  return { n: Math.floor(hours / 24), unit: "d" };
}
