import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDecisionStore } from "@/store/decisionStore";
import { Card } from "@/components/ui/Card";
import { ConfidenceBadge } from "@/components/ui/ConfidenceBadge";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/Select";

const ACTION_FILTERS = ["all", "approve", "reject", "escalate", "override", "final_decision"] as const;

export function AuditConsole() {
  const navigate = useNavigate();
  const decisions = useDecisionStore((s) => s.decisions);
  const [actionFilter, setActionFilter] = useState<string>("all");

  const rows = useMemo(() => {
    return decisions
      .filter((d) => (actionFilter === "all" ? true : d.action === actionFilter))
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  }, [decisions, actionFilter]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-ink">Audit Console</h1>
        <p className="text-sm text-ink-muted">Search and reconstruct any decision made on the platform.</p>
      </div>

      <Select value={actionFilter} onValueChange={setActionFilter}>
        <SelectTrigger className="w-48">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {ACTION_FILTERS.map((f) => (
            <SelectItem key={f} value={f} className="capitalize">
              {f.replace("_", " ")}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Card className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border text-xs uppercase tracking-wide text-ink-muted">
              <th className="px-4 py-3 font-medium">Decision</th>
              <th className="px-4 py-3 font-medium">Case</th>
              <th className="px-4 py-3 font-medium">Actor</th>
              <th className="px-4 py-3 font-medium">Confidence</th>
              <th className="px-4 py-3 font-medium">Timestamp</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((d) => (
              <tr
                key={d.id}
                onClick={() => navigate(`/app/auditor/replay/${d.id}`)}
                className="cursor-pointer border-b border-border last:border-0 hover:bg-surface-sunken"
              >
                <td className="px-4 py-3 font-mono-nums text-xs text-ink-secondary">{d.id}</td>
                <td className="px-4 py-3 font-medium text-ink">{d.applicationId}</td>
                <td className="px-4 py-3 text-ink-secondary">{d.actorName}</td>
                <td className="px-4 py-3"><ConfidenceBadge confidence={d.confidence} /></td>
                <td className="px-4 py-3 text-xs text-ink-muted">{new Date(d.timestamp).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p className="p-6 text-center text-sm text-ink-muted">No decisions match this search.</p>}
      </Card>
    </div>
  );
}
