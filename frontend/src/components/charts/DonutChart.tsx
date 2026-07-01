"use client";

import { useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Sector, Tooltip } from "recharts";

type Slice = { name: string; value: number; color?: string };

const PALETTE = [
  "var(--signal-blue)",
  "var(--pulse-green)",
  "var(--alert-amber)",
  "var(--surge-purple)",
  "var(--danger-red)",
  "var(--text-muted)",
];

/** The hovered slice grows slightly and gains a soft outer ring. */
function ActiveSlice(props: any) {
  const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill } = props;
  return (
    <g>
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius}
        outerRadius={outerRadius + 6}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
      />
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={outerRadius + 8}
        outerRadius={outerRadius + 10}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
        opacity={0.4}
      />
    </g>
  );
}

export function DonutChart({ data, height = 240 }: { data: Slice[]; height?: number }) {
  const [active, setActive] = useState<number | undefined>(undefined);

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
          activeIndex={active}
          activeShape={ActiveSlice}
          onMouseEnter={(_, i) => setActive(i)}
          onMouseLeave={() => setActive(undefined)}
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
