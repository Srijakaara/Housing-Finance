import { useNavigate, useSearchParams } from "react-router-dom";
import { X } from "lucide-react";
import { useDecisionStore } from "@/store/decisionStore";
import { ConfidenceBadge } from "@/components/ui/ConfidenceBadge";
import { Chip } from "@/components/ui/Chip";
import { Card } from "@/components/ui/Card";

export function EscalatedQueue() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const applications = useDecisionStore((s) => s.applications);

  const exposureFilter = searchParams.get("exposure") === "high";
  const ltvFilter = searchParams.get("ltv") === "breach";

  function clearFilters() {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete("exposure");
      next.delete("ltv");
      return next;
    });
  }

  const rows = applications
    .filter((a) => a.status === "escalated")
    .filter((a) => (exposureFilter ? a.loanAmount > 8000000 : true))
    .filter((a) => (ltvFilter ? a.requestedLtv > 78 : true))
    .sort((a, b) => b.loanAmount - a.loanAmount);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-ink">Escalated Queue</h1>
          <p className="text-sm text-ink-muted">Prioritised by loan exposure, valuation/title risk, confidence, and regulatory impact.</p>
        </div>
        {(exposureFilter || ltvFilter) && (
          <Chip tone="warning" className="gap-1.5">
            {exposureFilter ? "High-exposure" : "LTV breach"}
            <button onClick={clearFilters} aria-label="Clear filter">
              <X className="h-3 w-3" />
            </button>
          </Chip>
        )}
      </div>

      <Card className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border text-xs uppercase tracking-wide text-ink-muted">
              <th className="px-4 py-3 font-medium">Case</th>
              <th className="px-4 py-3 font-medium">Exposure</th>
              <th className="px-4 py-3 font-medium">LTV</th>
              <th className="px-4 py-3 font-medium">Risk signals</th>
              <th className="px-4 py-3 font-medium">Confidence</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((a) => (
              <tr
                key={a.id}
                onClick={() => navigate(`/app/domain-lead/review/${a.id}`)}
                className="cursor-pointer border-b border-border last:border-0 hover:bg-surface-sunken"
              >
                <td className="px-4 py-3">
                  <p className="font-medium text-ink">{a.borrower.name}</p>
                  <p className="text-xs text-ink-muted">{a.id} · {a.property.microMarket}</p>
                </td>
                <td className="px-4 py-3 font-mono-nums text-ink-secondary">₹{a.loanAmount.toLocaleString("en-IN")}</td>
                <td className="px-4 py-3 font-mono-nums text-ink-secondary">{a.requestedLtv}%</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {a.title.redFlags.length > 0 && <Chip tone="danger">Title flag</Chip>}
                    {a.forgery.riskScore > 0.3 && <Chip tone="warning">Forgery risk</Chip>}
                    {a.flagged && <Chip tone="brand">Safety gate</Chip>}
                  </div>
                </td>
                <td className="px-4 py-3"><ConfidenceBadge confidence={a.aiConfidence} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p className="p-6 text-center text-sm text-ink-muted">No escalated cases.</p>}
      </Card>
    </div>
  );
}
