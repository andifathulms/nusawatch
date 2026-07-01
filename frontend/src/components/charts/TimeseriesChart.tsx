"use client";

import {
  Area,
  Brush,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { TimePoint } from "@/lib/api";
import { TIMEZONE_LABEL, formatTone, getToneColor } from "@/lib/utils";

type Metric = "article_count" | "avg_tone";

type Props = {
  data: TimePoint[];
  metric?: Metric;
  color?: string;
  height?: number;
  /** Show a draggable range selector; auto-on for long series. */
  zoomable?: boolean;
  /** Human name of the series, used for the accessible label. */
  label?: string;
};

const fmtDate = (d: string) =>
  new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric" });

/** Tooltip that reads value + tone colour, labelled with the timezone. */
function ChartTooltip({
  active,
  payload,
  label,
  metric,
}: {
  active?: boolean;
  payload?: Array<{ value: number | null }>;
  label?: string;
  metric: Metric;
}) {
  if (!active || !payload?.length) return null;
  const value = payload[0].value;
  const isTone = metric === "avg_tone";
  return (
    <div className="rounded-lg border border-border bg-surface-raised px-3 py-2 text-xs shadow-md">
      <div className="mb-1 text-text-muted">
        {label ? fmtDate(label) : ""} · {TIMEZONE_LABEL}
      </div>
      <div className="data-num text-sm font-medium">
        {value === null || value === undefined ? (
          <span className="text-text-muted">—</span>
        ) : isTone ? (
          <span className={getToneColor(value)}>{formatTone(value)}</span>
        ) : (
          <span className="text-text-primary">
            {value.toLocaleString()}{" "}
            <span className="text-text-muted">articles</span>
          </span>
        )}
      </div>
    </div>
  );
}

/** Interactive volume / tone time series: gradient area, hover crosshair +
 *  active dot, a neutral reference line for tone, and drag-to-zoom on long
 *  ranges. X axis labelled WIB per data-quality rules. */
export function TimeseriesChart({
  data,
  metric = "article_count",
  color = "var(--signal-blue)",
  height = 260,
  zoomable,
  label,
}: Props) {
  const isTone = metric === "avg_tone";
  const showBrush = zoomable ?? data.length > 45;
  const gid = `ts-grad-${metric}`;

  // Accessible summary + data table (the recharts SVG isn't screen-reader-navigable).
  const unit = isTone ? "average tone" : "articles";
  const name = label ?? (isTone ? "Sentiment" : "Coverage volume");
  const values = data
    .map((d) => d[metric])
    .filter((v): v is number => v !== null && v !== undefined);
  const summary = values.length
    ? `${name} time series, ${data.length} points from ${fmtDate(
        data[0].date,
      )} to ${fmtDate(data[data.length - 1].date)}. ${unit} ranges ${
        isTone ? formatTone(Math.min(...values)) : Math.min(...values).toLocaleString()
      } to ${
        isTone ? formatTone(Math.max(...values)) : Math.max(...values).toLocaleString()
      }.`
    : `${name} time series — no data.`;

  return (
    <figure className="m-0" role="group" aria-label={summary}>
      <div aria-hidden="true">
        {renderChart()}
      </div>
      <table className="sr-only">
        <caption>{summary}</caption>
        <thead>
          <tr>
            <th scope="col">Date</th>
            <th scope="col">{isTone ? "Average tone" : "Articles"}</th>
          </tr>
        </thead>
        <tbody>
          {data.map((d) => (
            <tr key={d.date}>
              <td>{fmtDate(d.date)}</td>
              <td>
                {d[metric] === null || d[metric] === undefined
                  ? "—"
                  : isTone
                    ? formatTone(d[metric])
                    : (d[metric] as number).toLocaleString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );

  function renderChart() {
    return (
      <ResponsiveContainer width="100%" height={height}>
      <ComposedChart
        data={data}
        margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
      >
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.25} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
        <XAxis
          dataKey="date"
          tickFormatter={fmtDate}
          tick={{ fill: "var(--text-muted)", fontSize: 11 }}
          stroke="var(--border)"
          minTickGap={24}
          label={{
            value: TIMEZONE_LABEL,
            position: "insideBottomRight",
            fill: "var(--text-muted)",
            fontSize: 10,
            dy: 12,
          }}
        />
        <YAxis
          tick={{ fill: "var(--text-muted)", fontSize: 11 }}
          stroke="var(--border)"
          domain={isTone ? [-10, 10] : ["auto", "auto"]}
          width={40}
        />
        {isTone && (
          <ReferenceLine y={0} stroke="var(--border-strong)" strokeDasharray="4 4" />
        )}
        <Tooltip
          content={<ChartTooltip metric={metric} />}
          cursor={{ stroke: color, strokeWidth: 1, strokeDasharray: "4 4" }}
        />
        <Area
          type="monotone"
          dataKey={metric}
          stroke="none"
          fill={`url(#${gid})`}
          connectNulls
          isAnimationActive={false}
        />
        <Line
          type="monotone"
          dataKey={metric}
          stroke={color}
          strokeWidth={2}
          dot={false}
          activeDot={{
            r: 4,
            stroke: "var(--void)",
            strokeWidth: 2,
            fill: color,
          }}
          connectNulls
        />
        {showBrush && (
          <Brush
            dataKey="date"
            height={22}
            travellerWidth={8}
            tickFormatter={fmtDate}
            stroke="var(--border-strong)"
            fill="var(--surface)"
          />
        )}
      </ComposedChart>
    </ResponsiveContainer>
    );
  }
}
