"use client";

export type RangeOption = { label: string; days: number };

const DEFAULT_OPTIONS: RangeOption[] = [
  { label: "7d", days: 7 },
  { label: "30d", days: 30 },
  { label: "90d", days: 90 },
];

/** Shared segmented time-range control. Parent owns the value (controlled). */
export function RangeControl({
  value,
  onChange,
  options = DEFAULT_OPTIONS,
  disabled = false,
}: {
  value: number;
  onChange: (days: number) => void;
  options?: RangeOption[];
  disabled?: boolean;
}) {
  return (
    <div
      role="group"
      aria-label="Time range"
      className="inline-flex items-center rounded-lg border border-border bg-surface-raised p-0.5"
    >
      {options.map((opt) => {
        const active = opt.days === value;
        return (
          <button
            key={opt.days}
            type="button"
            disabled={disabled}
            aria-pressed={active}
            onClick={() => onChange(opt.days)}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors disabled:opacity-50 ${
              active
                ? "bg-signal-blue/15 text-signal-blue-bright"
                : "text-text-muted hover:text-text-secondary"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
