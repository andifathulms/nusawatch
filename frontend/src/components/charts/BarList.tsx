/** Simple horizontal bar list for ranked breakdowns (languages, frames, domains). */
type Item = { label: React.ReactNode; value: number; color?: string };

export function BarList({ items }: { items: Item[] }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <ul className="space-y-2">
      {items.map((item, idx) => (
        <li key={idx} className="text-sm">
          <div className="mb-1 flex items-center justify-between">
            <span className="text-text-secondary">{item.label}</span>
            <span className="data-num text-text-primary">{item.value}</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-raised">
            <div
              className="h-full rounded-full"
              style={{
                width: `${(item.value / max) * 100}%`,
                backgroundColor: item.color ?? "var(--signal-blue)",
              }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
