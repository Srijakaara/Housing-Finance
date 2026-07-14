import { useNavigate } from "react-router-dom";
import { useDecisionStore } from "@/store/decisionStore";
import { KpiTile } from "@/components/ui/KpiTile";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/Button";

export function OperationalDashboard() {
  const navigate = useNavigate();
  const applications = useDecisionStore((s) => s.applications);

  const assigned = applications.filter((a) => a.status === "pending");
  const critical = applications.filter(
    (a) => a.priority === "critical" && a.status !== "approved" && a.status !== "auto_approved" && a.status !== "rejected"
  );
  const highPriority = applications.filter((a) => a.priority === "high" && a.status === "pending");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-ink">Operational Dashboard</h1>
        <p className="text-sm text-ink-muted">Where should I focus right now?</p>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <KpiTile
          label="Assigned work"
          value={String(assigned.length)}
          sublabel="Pending cases"
          onClick={() => navigate("/app/operational/queue?status=pending")}
        />
        <KpiTile
          label="Critical cases"
          value={String(critical.length)}
          sublabel="High-value or flagged"
          trend={critical.length > 0 ? "down" : "flat"}
          onClick={() => navigate("/app/operational/queue?status=all&priority=critical")}
        />
        <KpiTile
          label="High priority"
          value={String(highPriority.length)}
          sublabel="Above variance/risk tolerance"
          onClick={() => navigate("/app/operational/queue?status=pending&priority=high")}
        />
        <KpiTile
          label="Total in pipeline"
          value={String(applications.length)}
          sublabel="Across all statuses"
          onClick={() => navigate("/app/operational/queue?status=all")}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Critical cases requiring attention</CardTitle>
          <Button size="sm" variant="secondary" onClick={() => navigate("/app/operational/queue")}>
            Open Queue
          </Button>
        </CardHeader>
        <CardContent className="space-y-2">
          {critical.length === 0 && <p className="text-sm text-ink-muted">No critical cases pending.</p>}
          {critical.slice(0, 6).map((a) => (
            <button
              key={a.id}
              onClick={() => navigate(`/app/operational/workbench/${a.id}`)}
              className="flex w-full items-center justify-between rounded-lg border border-border p-3 text-left hover:border-navy-300"
            >
              <div>
                <p className="text-sm font-medium text-ink">{a.borrower.name} · {a.property.microMarket}</p>
                <p className="text-xs text-ink-muted">{a.id} · ₹{a.loanAmount.toLocaleString("en-IN")} · LTV {a.requestedLtv}%</p>
              </div>
              <StatusBadge status={a.status} />
            </button>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
