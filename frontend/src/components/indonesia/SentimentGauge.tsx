"use client";

import { useEffect, useRef, useState } from "react";
import { formatTone, getToneColor } from "@/lib/utils";
import { toneBandLabel } from "@/lib/gdelt";

const TONE_HEX = (v: number) =>
  v >= 3 ? "#22c55e" : v >= 0 ? "#f59e0b" : v >= -3 ? "#fb923c" : "#ef4444";

/** Animated radial sentiment orb: 7-day rolling tone vs 30-day average.
 *  Draws a 270° arc on a -10..+10 scale and counts the number up on mount. */
export function SentimentGauge({
  tone7d,
  tone30d,
}: {
  tone7d: number | null;
  tone30d: number | null;
}) {
  const target = tone7d ?? 0;
  const hasData = tone7d !== null;
  const delta = tone7d !== null && tone30d !== null ? tone7d - tone30d : null;
  const hex = TONE_HEX(target);

  const [shown, setShown] = useState(0);
  const raf = useRef<number>();

  useEffect(() => {
    if (!hasData) return;
    const start = performance.now();
    const dur = 900;
    const animate = (now: number) => {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      setShown(target * eased);
      if (t < 1) raf.current = requestAnimationFrame(animate);
    };
    raf.current = requestAnimationFrame(animate);
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, [target, hasData]);

  // Geometry: 270° sweep from 135° to 405°, radius 80, center 96,96.
  const R = 80;
  const C = 96;
  const sweep = 270;
  const startAngle = 135;
  const circumference = 2 * Math.PI * R;
  const arcLen = (sweep / 360) * circumference;
  const frac = (Math.max(-10, Math.min(10, shown)) + 10) / 20;

  const polar = (angleDeg: number) => {
    const a = (angleDeg * Math.PI) / 180;
    return { x: C + R * Math.cos(a), y: C + R * Math.sin(a) };
  };
  const p0 = polar(startAngle);
  const p1 = polar(startAngle + sweep);
  const pVal = polar(startAngle + sweep * frac);

  return (
    <div className="nusawatch-card relative overflow-hidden p-6">
      <div
        className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full opacity-25 blur-3xl"
        style={{ backgroundColor: hex }}
      />
      <div className="eyebrow">Indonesia in the world&apos;s eyes</div>

      <div className="mt-2 flex flex-col items-center">
        <div className="relative">
          <svg
            width="192"
            height="192"
            viewBox="0 0 192 192"
            role="img"
            aria-label={
              hasData
                ? `7-day tone ${formatTone(target)}, ${toneBandLabel(target)}`
                : "7-day tone: no data"
            }
          >
            {/* track */}
            <path
              d={`M ${p0.x} ${p0.y} A ${R} ${R} 0 1 1 ${p1.x} ${p1.y}`}
              fill="none"
              stroke="var(--border)"
              strokeWidth="10"
              strokeLinecap="round"
            />
            {/* value arc */}
            <path
              d={`M ${p0.x} ${p0.y} A ${R} ${R} 0 1 1 ${p1.x} ${p1.y}`}
              fill="none"
              stroke={hex}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={`${arcLen * frac} ${circumference}`}
              style={{
                filter: `drop-shadow(0 0 6px ${hex})`,
                transition: "stroke 0.4s",
              }}
            />
            {/* value tick */}
            {hasData && (
              <circle cx={pVal.x} cy={pVal.y} r="5" fill={hex} stroke="var(--void)" strokeWidth="2" />
            )}
          </svg>

          <div
            className="absolute inset-0 flex flex-col items-center justify-center"
            aria-hidden="true"
          >
            <span
              className={`data-num text-5xl font-medium ${getToneColor(target)}`}
            >
              {hasData ? formatTone(shown) : "—"}
            </span>
            <span className="mt-1 text-xs text-text-secondary">
              {hasData ? toneBandLabel(target) : "No data"}
            </span>
            <span className="text-[10px] uppercase tracking-wider text-text-muted">
              7-day tone
            </span>
          </div>
        </div>

        <div className="mt-3 flex w-full items-center justify-between text-[10px] text-text-muted">
          <span>−10 negative</span>
          <span>neutral</span>
          <span>+10 positive</span>
        </div>

        {delta !== null && (
          <div className="mt-3 flex items-center gap-1.5 rounded-full border border-border bg-surface-raised px-3 py-1 text-xs">
            <span
              className={
                delta > 0
                  ? "text-pulse-green"
                  : delta < 0
                    ? "text-danger-red"
                    : "text-text-muted"
              }
            >
              {delta > 0 ? "↑" : delta < 0 ? "↓" : "→"} {formatTone(delta)}
            </span>
            <span className="text-text-muted">
              vs 30-day avg ({formatTone(tone30d)})
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
