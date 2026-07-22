import { useMemo } from "react";
import type { LoanApplication } from "@/types/domain";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Chip } from "@/components/ui/Chip";
import { computeCaseTiming, formatDuration } from "@/lib/opsSavings";

export function RecentlyCompletedTable({ applications }: { applications: LoanApplication[] }) {
  const rows = useMemo(() => {
    return applications
      .filter((a) => a.status === "approved" || a.status === "auto_approved" || a.status === "rejected")
      .map((a) => ({ app: a, timing: computeCaseTiming(a) }))
      .sort((a, b) => b.app.submittedAt.localeCompare(a.app.submittedAt))
      .slice(0, 10);
  }, [applications]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recently Completed Cases</CardTitle>
        <p className="text-xs text-ink-muted">
          Approved, Auto Approved &amp; Rejected — tagged by AI vs. manual completion and time to complete.
        </p>
      </CardHeader>
      <div className="overflow-x-auto">
      <table className="w-full min-w-160 text-left text-sm">
        <thead>
          <tr className="border-b border-border text-xs uppercase tracking-wide text-ink-muted">
            <th className="px-4 py-3 font-medium">Borrower</th>
            <th className="px-4 py-3 font-medium">Micro-market</th>
            <th className="px-4 py-3 font-medium">Completed</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium">AI / Manual · Time</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ app, timing }) => (
            <tr key={app.id} className="border-b border-border last:border-0">
              <td className="px-4 py-3">
                <p className="font-medium text-ink">{app.borrower.name}</p>
                <p className="text-xs text-ink-muted">{app.id}</p>
              </td>
              <td className="px-4 py-3 text-ink-secondary">{app.property.microMarket}</td>
              <td className="px-4 py-3 text-xs text-ink-muted">
                {new Date(app.submittedAt).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
              </td>
              <td className="px-4 py-3"><StatusBadge status={app.status} /></td>
              <td className="px-4 py-3">
                {timing.fullyAutomated ? (
                  <Chip tone="brand">AI · {formatDuration(timing.withAiMinutes)}</Chip>
                ) : (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Chip tone="brand">With AI · {formatDuration(timing.withAiMinutes)}</Chip>
                    <span className="rounded-full bg-ink px-2 py-0.5 text-[11px] font-medium text-surface">
                      Without AI · {formatDuration(timing.withoutAiMinutes)}
                    </span>
                    <span className="w-full text-xs font-medium text-success">
                      Saved {formatDuration(timing.savedMinutes)}
                    </span>
                  </div>
                )}
              </td>
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={5} className="p-6 text-center text-sm text-ink-muted">No completed cases yet.</td>
            </tr>
          )}
        </tbody>
      </table>
      </div>
    </Card>
  );
}
