import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, CheckCircle2, XCircle, Gavel } from "lucide-react";
import { useDecisionStore } from "@/store/decisionStore";
import { useAuthStore } from "@/store/authStore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/Button";
import { CaseEvidence } from "@/components/workbench/CaseEvidence";
import { ExplainabilityPanel } from "@/components/workbench/ExplainabilityPanel";
import { CaseTimeline } from "@/components/workbench/CaseTimeline";
import { toast } from "@/components/ui/Toast";
import { buildCaseTimeline } from "@/lib/timeline";

export function ExpertReviewWorkbench() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const applications = useDecisionStore((s) => s.applications);
  const decisions = useDecisionStore((s) => s.decisions);
  const recordDecision = useDecisionStore((s) => s.recordDecision);
  const persona = useAuthStore((s) => s.persona)!;

  const app = applications.find((a) => a.id === id);
  const priorDecisions = decisions.filter((d) => d.applicationId === id).sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  const originalDecision = priorDecisions.find((d) => d.actor === "operational");

  if (!app) {
    return (
      <div className="p-6 text-center text-sm text-ink-muted">
        Case not found. <Button variant="ghost" onClick={() => navigate("/app/domain-lead/escalated")}>Back to queue</Button>
      </div>
    );
  }

  const requiresLegalSignOff = app.title.redFlags.length > 0;

  const safetyGateReasons: string[] = [
    ...(app.requestedLtv > 78 ? [`LTV ${app.requestedLtv}% exceeds the 78% safety-gate limit`] : []),
    ...(app.forgery.riskScore > 0.55 ? [`Forgery risk score ${app.forgery.riskScore.toFixed(2)} exceeds the 0.55 threshold`] : []),
    ...(Math.abs(app.avm.variancePct) > 12 ? [`Valuation variance ${app.avm.variancePct}% exceeds the 12% tolerance`] : []),
  ];

  function act(action: Parameters<typeof recordDecision>[0]["action"], reasonCode?: string, note?: string) {
    recordDecision({ applicationId: app!.id, actor: persona, action, overrideReasonCode: reasonCode, overrideNote: note });
    toast(action === "final_decision" ? "Final decision recorded" : "Case rejected", {
      tone: action === "reject" ? "danger" : "success",
    });
    navigate("/app/domain-lead/escalated");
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
            <p className="mt-1 text-xs text-ink-muted">{app.property.addressLine}, {app.property.microMarket}</p>
          </div>
          <StatusBadge status={app.status} />
        </CardHeader>
        <CardContent className="space-y-3">
          {originalDecision ? (
            <div className="rounded-lg border border-border bg-surface-sunken p-3">
              <p className="text-xs font-semibold text-ink-secondary">Operational decision comparison</p>
              <div className="mt-2 grid grid-cols-2 gap-3 text-xs">
                <div>
                  <p className="text-ink-muted">First-line action</p>
                  <p className="font-medium capitalize text-ink">{originalDecision.action.replace("_", " ")}</p>
                </div>
                <div>
                  <p className="text-ink-muted">AI recommendation</p>
                  <p className="font-medium capitalize text-ink">{app.aiRecommendation}</p>
                </div>
              </div>
              {originalDecision.action !== app.aiRecommendation && (
                <p className="mt-2 rounded-md bg-warning-100 px-2 py-1 text-xs text-warning">
                  Divergence: operational action differs from AI recommendation — review carefully.
                </p>
              )}
            </div>
          ) : (
            <div>
              <p className="text-xs text-ink-muted">No first-line decision on record; case escalated directly by safety gate.</p>
              {safetyGateReasons.length > 0 && (
                <ul className="mt-1.5 space-y-0.5 text-xs text-ink-secondary">
                  {safetyGateReasons.map((r) => (
                    <li key={r} className="flex items-start gap-1.5">
                      <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-warning" />
                      {r}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {requiresLegalSignOff && (
            <div className="flex items-center gap-2 rounded-lg bg-navy-50 px-3 py-2 text-xs text-navy-700">
              <Gavel className="h-4 w-4" /> Title chain has red flags — legal interpretation routes to empanelled lawyer for final sign-off.
            </div>
          )}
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
              <CaseTimeline compact events={buildCaseTimeline(app, priorDecisions)} />
            </CardContent>
          </Card>

          <ExplainabilityPanel app={app} showAiRecommendation={false} />

          <Card>
            <CardHeader>
              <CardTitle>Expert Decision</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              <Button variant="success" onClick={() => act("final_decision")}>
                <CheckCircle2 className="h-4 w-4" /> Approve — Final Decision
              </Button>
              <Button variant="danger" onClick={() => act("reject")}>
                <XCircle className="h-4 w-4" /> Reject — Final Decision
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
