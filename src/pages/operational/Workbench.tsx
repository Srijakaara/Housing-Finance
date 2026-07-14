import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, CheckCircle2, XCircle, ArrowUpRight, Info } from "lucide-react";
import { useDecisionStore } from "@/store/decisionStore";
import { useAuthStore } from "@/store/authStore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Chip } from "@/components/ui/Chip";
import { Button } from "@/components/ui/Button";
import { CaseEvidence } from "@/components/workbench/CaseEvidence";
import { ExplainabilityPanel } from "@/components/workbench/ExplainabilityPanel";
import { CaseTimeline } from "@/components/workbench/CaseTimeline";
import { toast } from "@/components/ui/Toast";
import { buildCaseTimeline } from "@/lib/timeline";

export function OperationalWorkbench() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const applications = useDecisionStore((s) => s.applications);
  const decisions = useDecisionStore((s) => s.decisions);
  const recordDecision = useDecisionStore((s) => s.recordDecision);
  const persona = useAuthStore((s) => s.persona)!;

  const app = applications.find((a) => a.id === id);
  if (!app) {
    return (
      <div className="p-6 text-center text-sm text-ink-muted">
        Case not found. <Button variant="ghost" onClick={() => navigate("/app/operational/queue")}>Back to queue</Button>
      </div>
    );
  }

  function act(action: Parameters<typeof recordDecision>[0]["action"], reasonCode?: string, note?: string) {
    recordDecision({ applicationId: app!.id, actor: persona, action, overrideReasonCode: reasonCode, overrideNote: note });
    toast(
      action === "approve" ? "Case approved" : action === "reject" ? "Case rejected" : action === "escalate" ? "Case escalated to Domain Lead" : "Override recorded",
      { tone: action === "reject" ? "danger" : "success" }
    );
    navigate("/app/operational/queue");
  }

  return (
    <div className="space-y-4">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-xs font-medium text-ink-muted hover:text-ink">
        <ArrowLeft className="h-3.5 w-3.5" /> Back
      </button>

      <Card>
        <CardHeader>
          <div>
            <CardTitle className="text-base">{app.borrower.name} — {app.id}</CardTitle>
            <p className="mt-1 text-xs text-ink-muted">
              {app.property.addressLine}, {app.property.microMarket}, {app.property.city}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge status={app.status} />
            {app.flagged && <Chip tone="danger">Safety gate: always HITL</Chip>}
          </div>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <p className="text-xs text-ink-muted">Loan amount</p>
            <p className="font-mono-nums text-sm font-semibold text-ink">₹{app.loanAmount.toLocaleString("en-IN")}</p>
          </div>
          <div>
            <p className="text-xs text-ink-muted">Requested LTV</p>
            <p className="font-mono-nums text-sm font-semibold text-ink">{app.requestedLtv}%</p>
          </div>
          <div>
            <p className="text-xs text-ink-muted">Borrower segment</p>
            <p className="text-sm font-semibold capitalize text-ink">{app.borrower.segment.replace("_", " ")}</p>
          </div>
          <div>
            <p className="text-xs text-ink-muted">CIBIL score</p>
            <p className="font-mono-nums text-sm font-semibold text-ink">{app.borrower.cibilScore}</p>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          <CaseEvidence app={app} />
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Case Timeline</CardTitle>
            </CardHeader>
            <CardContent className="max-h-64 overflow-y-auto">
              <CaseTimeline compact events={buildCaseTimeline(app, decisions.filter((d) => d.applicationId === app.id))} />
            </CardContent>
          </Card>

          <ExplainabilityPanel app={app} />

          {app.status === "pending" ? (
            <Card>
              <CardHeader>
                <CardTitle>Decision</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-2">
                <Button variant="success" onClick={() => act("approve")}>
                  <CheckCircle2 className="h-4 w-4" /> Approve
                </Button>
                <Button variant="danger" onClick={() => act("reject")}>
                  <XCircle className="h-4 w-4" /> Reject
                </Button>
                <Button variant="outline" onClick={() => act("escalate")}>
                  <ArrowUpRight className="h-4 w-4" /> Escalate to Domain Lead
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="flex items-start gap-2.5 p-4">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" />
                <p className="text-xs text-ink-secondary">
                  This case is <span className="font-medium capitalize">{app.status.replace("_", " ")}</span> —
                  no further first-line action is available here.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
