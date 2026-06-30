type EmptyStateProps = {
  title: string;
  hint?: React.ReactNode;
  icon?: React.ReactNode;
  variant?: "default" | "error";
  className?: string;
};

/** Friendly empty / error / unavailable state. Use instead of bare text. */
export function EmptyState({
  title,
  hint,
  icon,
  variant = "default",
  className = "",
}: EmptyStateProps) {
  const accent =
    variant === "error" ? "text-danger-red" : "text-text-secondary";
  return (
    <div
      className={`flex flex-col items-center justify-center gap-2 rounded px-6 py-10 text-center ${className}`}
    >
      <div
        className={`flex h-11 w-11 items-center justify-center rounded-full border border-border bg-surface-raised text-lg ${accent}`}
      >
        {icon ?? (variant === "error" ? "⚠" : "○")}
      </div>
      <div className="text-sm font-medium text-text-primary">{title}</div>
      {hint && (
        <div className="max-w-sm text-xs leading-relaxed text-text-muted">
          {hint}
        </div>
      )}
    </div>
  );
}
