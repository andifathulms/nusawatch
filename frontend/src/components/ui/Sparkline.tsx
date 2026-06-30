/** Tiny dependency-free SVG sparkline with a soft gradient fill.
 *  Pure presentational — safe in server components. */
export function Sparkline({
  data,
  width = 120,
  height = 36,
  color = "var(--signal-blue)",
  className = "",
}: {
  data: number[];
  width?: number;
  height?: number;
  color?: string;
  className?: string;
}) {
  const pts = data.filter((n) => typeof n === "number" && !Number.isNaN(n));
  if (pts.length < 2) {
    return <div className={className} style={{ width, height }} />;
  }

  const min = Math.min(...pts);
  const max = Math.max(...pts);
  const span = max - min || 1;
  const pad = 2;
  const stepX = (width - pad * 2) / (pts.length - 1);
  const y = (v: number) =>
    pad + (height - pad * 2) * (1 - (v - min) / span);

  const line = pts
    .map((v, i) => `${pad + i * stepX},${y(v)}`)
    .join(" ");
  const area = `${pad},${height - pad} ${line} ${pad + (pts.length - 1) * stepX},${height - pad}`;
  const gid = `spark-${pts.length}-${Math.round(min)}-${Math.round(max)}`;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={className}
      preserveAspectRatio="none"
      aria-hidden
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={area} fill={`url(#${gid})`} />
      <polyline
        points={line}
        fill="none"
        stroke={color}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
