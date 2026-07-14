import { useNavigate } from "react-router-dom";
import { useDecisionStore } from "@/store/decisionStore";
import { KpiTile } from "@/components/ui/KpiTile";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/Button";

export function DomainLeadDashboard() {
  const navigate = useNavigate();
  const applications = useDecisionStore((s) => s.applications);

  const escalated = applications.filter((a) => a.status === "escalated");
  const highExposure = escalated.filter((a) => a.loanAmount > 8000000);
  const policyExceptions = escalated.filter((a) => a.requestedLtv > 78);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-ink">Domain Lead Dashboard</h1>
        <p className="text-sm text-ink-muted">What needs expert judgment now?</p>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <KpiTile
          label="Critical escalations"
          value={String(escalated.length)}
          sublabel="Awaiting expert review"
          onClick={() => navigate("/app/domain-lead/escalated")}
        />
        <KpiTile
          label="High-exposure"
          value={String(highExposure.length)}
          sublabel="> ₹80L loan amount"
          onClick={() => navigate("/app/domain-lead/escalated?exposure=high")}
        />
        <KpiTile
          label="Policy exceptions"
          value={String(policyExceptions.length)}
          sublabel="LTV breach"
          onClick={() => navigate("/app/domain-lead/escalated?ltv=breach")}
        />
        <KpiTile
          label="Pending expert review"
          value={String(escalated.length)}
          onClick={() => navigate("/app/domain-lead/escalated")}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Escalated cases</CardTitle>
          <Button size="sm" variant="secondary" onClick={() => navigate("/app/domain-lead/escalated")}>
            Open Escalated Queue
          </Button>
        </CardHeader>
        <CardContent className="space-y-2">
          {escalated.length === 0 && <p className="text-sm text-ink-muted">No escalations pending.</p>}
          {escalated.slice(0, 6).map((a) => (
            <button
              key={a.id}
              onClick={() => navigate(`/app/domain-lead/review/${a.id}`)}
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
