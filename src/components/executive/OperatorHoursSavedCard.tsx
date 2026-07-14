import { Timer, Bot, UserCheck } from "lucide-react";
import type { LoanApplication } from "@/types/domain";
import { Card, CardContent } from "@/components/ui/Card";
import { computeOperatorHoursSaved } from "@/lib/opsSavings";

export function OperatorHoursSavedCard({ applications }: { applications: LoanApplication[] }) {
  const summary = computeOperatorHoursSaved(applications);

  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-ink">
            <Timer className="h-4 w-4 text-navy-600" /> Operator Hours Saved by AI
          </div>
          <span className="flex items-center gap-1.5 rounded-full bg-success-100 px-3 py-1 text-xs font-medium text-success">
            <span className="h-1.5 w-1.5 rounded-full bg-success" /> Accumulating daily
          </span>
        </div>

        <div className="mt-3 flex items-baseline gap-2">
          <span className="font-mono-nums text-3xl font-bold text-ink">{summary.totalHours.toFixed(1)}</span>
          <span className="text-lg font-semibold text-ink-muted">h</span>
          <span className="text-sm text-ink-muted">saved this period</span>
        </div>
        <p className="mt-1 text-xs font-medium text-navy-600">
          ≈ {Math.round(summary.workingDays)} working days freed from manual ops
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl bg-navy-50 p-4">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-navy-700">
              <Bot className="h-3.5 w-3.5" /> AI Auto-Resolved
            </p>
            <p className="mt-1 font-mono-nums text-2xl font-bold text-ink">
              {summary.autoResolved.hours.toFixed(1)}<span className="text-sm font-semibold text-ink-muted">h</span>
            </p>
            <p className="mt-1 text-xs text-ink-secondary">{summary.autoResolved.count} cases — zero ops involvement</p>
            <p className="mt-1 text-xs font-medium text-navy-700">AI handled end-to-end, no human touch needed</p>
          </div>

          <div className="rounded-xl bg-success-100 p-4">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-success">
              <UserCheck className="h-3.5 w-3.5" /> AI-Assisted Review
            </p>
            <p className="mt-1 font-mono-nums text-2xl font-bold text-ink">
              {summary.aiAssisted.hours.toFixed(1)}<span className="text-sm font-semibold text-ink-muted">h</span>
            </p>
            <p className="mt-1 text-xs text-ink-secondary">{summary.aiAssisted.count} cases — AI prepped, ops signed off</p>
            <p className="mt-1 text-xs font-medium text-success">Research &amp; checks done by AI, human gave final call</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
