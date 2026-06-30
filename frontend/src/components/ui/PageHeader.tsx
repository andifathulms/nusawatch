/** Consistent page intro: eyebrow + gradient title + description + optional
 *  right-aligned action/slot. Use at the top of every route. */
export function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <header className="animate-in flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-1.5">
        {eyebrow && <div className="eyebrow text-signal-blue-bright">{eyebrow}</div>}
        <h1 className="text-3xl font-bold tracking-tight text-gradient">
          {title}
        </h1>
        {description && (
          <p className="max-w-2xl text-sm leading-relaxed text-text-secondary">
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </header>
  );
}
