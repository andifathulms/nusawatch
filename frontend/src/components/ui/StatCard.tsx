import { Sparkline } from "./Sparkline";

type Accent = "blue" | "green" | "amber" | "red" | "purple" | "cyan";

const ACCENT_VAR: Record<Accent, string> = {
  blue: "var(--signal-blue)",
  green: "var(--pulse-green)",
  amber: "var(--alert-amber)",
  red: "var(--danger-red)",
  purple: "var(--surge-purple)",
  cyan: "var(--cyan)",
};

type StatCardProps = {
  label: string;
  value: React.ReactNode;
  delta?: { value: number; suffix?: string } | null;
  hint?: string;
  spark?: number[];
  accent?: Accent;
};

/** Metric card: label + big value + optional delta, sparkline and accent rail. */
export function StatCard({
  label,
  value,
  delta,
  hint,
  spark,
  accent = "blue",
}: StatCardProps) {
  const deltaColor =
    delta && delta.value > 0
      ? "text-pulse-green"
      : delta && delta.value < 0
        ? "text-danger-red"
        : "text-text-muted";
  const accentColor = ACCENT_VAR[accent];

  return (
    <div className="nusawatch-card nusawatch-card-hover group overflow-hidden p-4">
      {/* accent rail */}
      <span
        className="absolute inset-y-0 left-0 w-0.5 opacity-60 transition-opacity group-hover:opacity-100"
        style={{ backgroundColor: accentColor }}
      />
      <div className="flex items-start justify-between gap-2">
        <div className="eyebrow">{label}</div>
        {spark && spark.length > 1 && (
          <Sparkline data={spark} width={72} height={24} color={accentColor} />
        )}
      </div>
      <div className="data-num mt-2 text-3xl font-medium text-text-primary">
        {value}
      </div>
      <div className="mt-1 flex items-center gap-2">
        {delta && (
          <span className={`text-sm ${deltaColor}`}>
            {delta.value > 0 ? "↑" : delta.value < 0 ? "↓" : "→"}{" "}
            {Math.abs(delta.value).toFixed(1)}
            {delta.suffix ?? ""}
          </span>
        )}
        {hint && <span className="text-xs text-text-muted">{hint}</span>}
      </div>
    </div>
  );
}
