type StatCardProps = {
  label: string;
  value: React.ReactNode;
  delta?: { value: number; suffix?: string } | null;
  hint?: string;
};

/** Metric card: label + big value + optional delta. */
export function StatCard({ label, value, delta, hint }: StatCardProps) {
  const deltaColor =
    delta && delta.value > 0
      ? "text-pulse-green"
      : delta && delta.value < 0
        ? "text-danger-red"
        : "text-text-muted";

  return (
    <div className="sorot-card p-4">
      <div className="text-xs uppercase tracking-wide text-text-secondary">
        {label}
      </div>
      <div className="data-num mt-2 text-3xl font-medium text-text-primary">
        {value}
      </div>
      {delta && (
        <div className={`mt-1 text-sm ${deltaColor}`}>
          {delta.value > 0 ? "↑" : delta.value < 0 ? "↓" : "→"}{" "}
          {Math.abs(delta.value).toFixed(1)}
          {delta.suffix ?? ""}
        </div>
      )}
      {hint && <div className="mt-1 text-xs text-text-muted">{hint}</div>}
    </div>
  );
}
