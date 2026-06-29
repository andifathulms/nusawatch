/** GDELT reference constants used client-side for labels and color scales.
 *
 * Note: per the key decisions, the DOC 2.0 API is NOT called directly from the
 * browser — topic searches go through the backend proxy in api.ts. This module
 * only holds static reference data (theme labels, tone bands).
 */

export const TONE_BANDS = [
  { min: 5, max: 10, label: "Very positive", color: "var(--pulse-green)" },
  { min: 1, max: 5, label: "Mildly positive", color: "var(--pulse-green)" },
  { min: -1, max: 1, label: "Neutral", color: "var(--alert-amber)" },
  { min: -5, max: -1, label: "Mildly negative", color: "var(--danger-red)" },
  { min: -10, max: -5, label: "Very negative", color: "var(--danger-red)" },
];

export function toneBandLabel(v: number): string {
  const band = TONE_BANDS.find((b) => v >= b.min && v < b.max);
  return band ? band.label : "Neutral";
}

export const FRAME_LABELS: Record<string, string> = {
  investment: "Investment & development",
  environment: "Environment / deforestation",
  political: "Political risk / governance",
  disaster: "Disaster & relief",
  indigenous: "Indigenous rights",
  progress: "Infrastructure progress",
  other: "Other",
};

export const FRAME_COLORS: Record<string, string> = {
  investment: "var(--signal-blue)",
  environment: "var(--pulse-green)",
  political: "var(--surge-purple)",
  disaster: "var(--danger-red)",
  indigenous: "var(--alert-amber)",
  progress: "var(--signal-blue)",
  other: "var(--text-muted)",
};

/** Parse GDELT seendate (20240315T143000Z) into a Date. */
export function parseSeenDate(value: string): Date | null {
  const m = value?.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/);
  if (!m) return null;
  const [, y, mo, d, h, mi, s] = m;
  return new Date(
    Date.UTC(+y, +mo - 1, +d, +h, +mi, +s),
  );
}
