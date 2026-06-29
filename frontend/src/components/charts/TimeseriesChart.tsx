"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { TimePoint } from "@/lib/api";
import { TIMEZONE_LABEL } from "@/lib/utils";

type Props = {
  data: TimePoint[];
  metric?: "article_count" | "avg_tone";
  color?: string;
  height?: number;
};

/** Volume / tone time series. X axis labelled WIB per data-quality rules. */
export function TimeseriesChart({
  data,
  metric = "article_count",
  color = "var(--signal-blue)",
  height = 260,
}: Props) {
  const fmtDate = (d: string) =>
    new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric" });

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
        <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
        <XAxis
          dataKey="date"
          tickFormatter={fmtDate}
          tick={{ fill: "var(--text-muted)", fontSize: 11 }}
          stroke="var(--border)"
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
          domain={metric === "avg_tone" ? [-10, 10] : ["auto", "auto"]}
        />
        <Tooltip
          contentStyle={{
            background: "var(--surface-raised)",
            border: "1px solid var(--border)",
            borderRadius: 8,
            color: "var(--text-primary)",
          }}
          labelFormatter={(d) => `${fmtDate(d as string)} · ${TIMEZONE_LABEL}`}
        />
        <Line
          type="monotone"
          dataKey={metric}
          stroke={color}
          strokeWidth={2}
          dot={false}
          connectNulls
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
