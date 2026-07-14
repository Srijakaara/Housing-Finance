import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { X } from "lucide-react";
import { useDecisionStore } from "@/store/decisionStore";
import { ConfidenceBadge } from "@/components/ui/ConfidenceBadge";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Chip } from "@/components/ui/Chip";
import { Card } from "@/components/ui/Card";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/Select";
import type { CaseStatus, LoanApplication } from "@/types/domain";
import { isOverridden, latestDecisionByCase as buildLatestDecisionByCase } from "@/lib/overrides";

type QueueFilter = "all" | "pending" | "escalated" | "approved" | "auto_approved" | "rejected";

const FILTERS: { value: QueueFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "escalated", label: "Escalated" },
  { value: "approved", label: "Approved" },
  { value: "auto_approved", label: "Auto Approved" },
  { value: "rejected", label: "Reject" },
];

export function OperationalQueue() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const applications = useDecisionStore((s) => s.applications);
  const decisions = useDecisionStore((s) => s.decisions);

  const initialStatus = (searchParams.get("status") as QueueFilter) || "pending";
  const initialPriority = searchParams.get("priority") as LoanApplication["priority"] | null;

  const [filter, setFilter] = useState<QueueFilter>(FILTERS.some((f) => f.value === initialStatus) ? initialStatus : "pending");
  const [priorityFilter, setPriorityFilter] = useState<LoanApplication["priority"] | null>(initialPriority);

  function selectFilter(f: QueueFilter) {
    setFilter(f);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set("status", f);
      return next;
    });
  }

  function clearPriority() {
    setPriorityFilter(null);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete("priority");
      return next;
    });
  }

  const latestDecisionByCase = useMemo(() => buildLatestDecisionByCase(decisions), [decisions]);

  function overrideInfo(app: LoanApplication) {
    const decision = latestDecisionByCase.get(app.id);
    if (!decision) return { state: "none" as const };
    return isOverridden(app, decision)
      ? { state: "overridden" as const, reasonCode: decision.overrideReasonCode, action: decision.action }
      : { state: "aligned" as const };
  }

  const rows = useMemo(() => {
    const base = applications
      .filter((a) => (filter === "all" ? true : a.status === (filter as CaseStatus)))
      .filter((a) => (priorityFilter ? a.priority === priorityFilter : true));
    return [...base].sort((a, b) => {
      const rank = { critical: 0, high: 1, normal: 2 };
      return rank[a.priority] - rank[b.priority] || b.aiConfidence - a.aiConfidence;
    });
  }, [applications, filter, priorityFilter]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-ink">Work Queue</h1>
          <p className="text-sm text-ink-muted">AI-prioritised by confidence, exposure, and disbursement-SLA urgency.</p>
        </div>
        <div className="flex items-center gap-2">
          {priorityFilter && (
            <Chip tone={priorityFilter === "critical" ? "danger" : "warning"} className="gap-1.5">
              Priority: {priorityFilter}
              <button onClick={clearPriority} aria-label="Clear priority filter">
                <X className="h-3 w-3" />
              </button>
            </Chip>
          )}
          <Select value={filter} onValueChange={(v) => selectFilter(v as QueueFilter)}>
            <SelectTrigger className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {FILTERS.map((f) => (
                <SelectItem key={f.value} value={f.value}>
                  {f.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border text-xs uppercase tracking-wide text-ink-muted">
              <th className="px-4 py-3 font-medium">Case</th>
              <th className="px-4 py-3 font-medium">Micro-market</th>
              <th className="px-4 py-3 font-medium">LTV</th>
              <th className="px-4 py-3 font-medium">Signals</th>
              <th className="px-4 py-3 font-medium">Confidence</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Override</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((a) => {
              const override = overrideInfo(a);
              return (
                <tr
                  key={a.id}
                  onClick={() => navigate(`/app/operational/workbench/${a.id}`)}
                  className="cursor-pointer border-b border-border last:border-0 hover:bg-surface-sunken"
                >
                  <td className="px-4 py-3">
                    <p className="font-medium text-ink">{a.borrower.name}</p>
                    <p className="text-xs text-ink-muted">{a.id}</p>
                  </td>
                  <td className="px-4 py-3 text-ink-secondary">{a.property.microMarket}</td>
                  <td className="px-4 py-3 font-mono-nums text-ink-secondary">{a.requestedLtv}%</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {a.title.redFlags.length > 0 && <Chip tone="danger">Title flag</Chip>}
                      {a.forgery.riskScore > 0.3 && <Chip tone="warning">Forgery risk</Chip>}
                      {Math.abs(a.avm.variancePct) > 8 && <Chip tone="warning">High variance</Chip>}
                    </div>
                  </td>
                  <td className="px-4 py-3"><ConfidenceBadge confidence={a.aiConfidence} /></td>
                  <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
                  <td className="px-4 py-3">
                    {(override.state === "none" || override.state === "aligned") && (
                      <span className="text-xs text-ink-muted">—</span>
                    )}
                    {override.state === "overridden" && (
                      <Chip tone="warning" title={override.reasonCode?.replace(/_/g, " ")}>
                        Overridden{override.reasonCode ? ` · ${override.reasonCode.replace(/_/g, " ")}` : ""}
                      </Chip>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {rows.length === 0 && <p className="p-6 text-center text-sm text-ink-muted">No cases match this filter.</p>}
      </Card>
    </div>
  );
}
