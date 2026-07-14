import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, ResponsiveContainer } from "recharts";
import type { KpiDefinition } from "@/types/domain";

export function KpiTrendChart({ kpi }: { kpi: KpiDefinition }) {
  return (
    <div className="h-40 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={kpi.series} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
          <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="week" tick={{ fontSize: 11, fill: "var(--ink-muted)" }} axisLine={{ stroke: "var(--border-strong)" }} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: "var(--ink-muted)" }} axisLine={false} tickLine={false} width={40} />
          <Tooltip
            contentStyle={{
              background: "var(--surface-raised)",
              border: "1px solid var(--border)",
              borderRadius: 8,
              fontSize: 12,
            }}
            labelStyle={{ color: "var(--ink)" }}
            formatter={(value: number) => [`${value}${kpi.unit}`, kpi.label]}
          />
          <ReferenceLine y={kpi.target} stroke="var(--success)" strokeDasharray="4 4" label={{ value: "Target", position: "right", fontSize: 10, fill: "var(--success)" }} />
          <Line type="monotone" dataKey="value" stroke="var(--chart-blue)" strokeWidth={2} dot={{ r: 3, fill: "var(--chart-blue)" }} activeDot={{ r: 5 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
