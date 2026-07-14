import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell, ResponsiveContainer, LabelList } from "recharts";

const COLORS: Record<string, string> = {
  Pending: "var(--chart-blue)",
  Escalated: "var(--chart-purple)",
  Approved: "var(--chart-teal)",
  "Auto Approved": "var(--chart-green)",
  Rejected: "var(--chart-red)",
  Overridden: "var(--chart-amber)",
};

export function CaseStatusChart({ data }: { data: { status: string; count: number }[] }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 24, right: 16, bottom: 0, left: 4 }}>
          <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="status" tick={{ fontSize: 11, fill: "var(--ink-muted)" }} axisLine={{ stroke: "var(--border-strong)" }} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: "var(--ink-muted)" }} axisLine={false} tickLine={false} width={36} allowDecimals={false} />
          <Tooltip
            contentStyle={{ background: "var(--surface-raised)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }}
            labelStyle={{ color: "var(--ink)" }}
            formatter={(value: number) => [value, "Cases"]}
          />
          <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={56}>
            {data.map((d) => (
              <Cell key={d.status} fill={COLORS[d.status] ?? "var(--chart-blue)"} />
            ))}
            <LabelList dataKey="count" position="top" style={{ fontSize: 11, fill: "var(--ink-secondary)" }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
