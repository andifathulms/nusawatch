"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

type Slice = { name: string; value: number; color?: string };

const PALETTE = [
  "var(--signal-blue)",
  "var(--pulse-green)",
  "var(--alert-amber)",
  "var(--surge-purple)",
  "var(--danger-red)",
  "var(--text-muted)",
];

export function DonutChart({ data, height = 240 }: { data: Slice[]; height?: number }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          innerRadius="55%"
          outerRadius="80%"
          paddingAngle={2}
          stroke="var(--void)"
        >
          {data.map((slice, i) => (
            <Cell key={slice.name} fill={slice.color ?? PALETTE[i % PALETTE.length]} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            background: "var(--surface-raised)",
            border: "1px solid var(--border)",
            borderRadius: 8,
            color: "var(--text-primary)",
          }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
