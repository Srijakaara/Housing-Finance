import { AlertTriangle, Check, CheckCircle2, TrendingDown, X } from "lucide-react";
import type { LoanApplication } from "@/types/domain";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { ConfidenceBadge } from "@/components/ui/ConfidenceBadge";
import { Chip } from "@/components/ui/Chip";

function statusReason(app: LoanApplication) {
  switch (app.status) {
    case "auto_approved":
      return `Auto-approved: confidence ${(app.aiConfidence * 100).toFixed(0)}% cleared the autonomy threshold with no safety-gate flags, so the AI decision was actioned without human review.`;
    case "escalated":
      if (app.flagged) {
        return "Escalated: safety gate triggered — LTV, forgery risk, or valuation variance breached the always-HITL threshold.";
      }
      return `Escalated: AI confidence (${(app.aiConfidence * 100).toFixed(0)}%) fell below the auto-decision threshold, so the case was routed to a human reviewer.`;
    case "rejected":
      if (app.forgery.riskScore > 0.6) {
        return `Rejected: forgery risk score (${app.forgery.riskScore.toFixed(2)}) exceeded the acceptable limit.`;
      }
      if (app.title.redFlags.length > 0) {
        return "Rejected: title chain red flags combined with low title confidence.";
      }
      return "Rejected following human review of the AI recommendation.";
    case "approved":
      return "Approved by a human reviewer after evaluating the AI recommendation and case evidence.";
    default:
      if (app.aiRecommendation === "reject") return "AI recommends rejection due to forgery risk or unresolved title red flags.";
      if (app.aiRecommendation === "escalate") return "AI recommends escalation — confidence or safety-gate thresholds were not met for auto-decisioning.";
      return "AI recommends approval — all signals are within tolerance.";
  }
}

export function ExplainabilityPanel({ app, showAiRecommendation = true }: { app: LoanApplication; showAiRecommendation?: boolean }) {
  const positives: string[] = [
    ...app.avm.registrySignals,
    ...(app.title.redFlags.length === 0 ? ["No title red flags detected"] : []),
    ...(app.forgery.riskScore < 0.3 ? ["Low forgery risk across all signals"] : []),
  ];
  const negatives: string[] = [
    ...app.title.redFlags,
    ...app.forgery.signals.map((s) => `${s.signal}: ${s.detail}`),
    ...(Math.abs(app.avm.variancePct) > 8 ? [`Valuer variance ${app.avm.variancePct}% exceeds tolerance`] : []),
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Explainability</CardTitle>
        <ConfidenceBadge confidence={app.aiConfidence} />
      </CardHeader>
      <CardContent className="space-y-4">
        {showAiRecommendation && (
          <div className="flex items-center justify-between rounded-lg bg-surface-sunken px-3 py-2">
            <span className="text-xs font-medium text-ink-muted">AI recommends</span>
            <Chip tone={app.aiRecommendation === "approve" ? "success" : app.aiRecommendation === "reject" ? "danger" : "warning"}>
              {app.aiRecommendation === "approve" && <CheckCircle2 className="h-3 w-3" />}
              {app.aiRecommendation === "reject" && <TrendingDown className="h-3 w-3" />}
              {app.aiRecommendation === "escalate" && <AlertTriangle className="h-3 w-3" />}
              {app.aiRecommendation.charAt(0).toUpperCase() + app.aiRecommendation.slice(1)}
            </Chip>
          </div>
        )}

        <p className="rounded-lg border border-border bg-surface-sunken/50 px-3 py-2 text-xs text-ink-secondary">
          <span className="font-medium text-ink-muted">Reason: </span>
          {statusReason(app)}
        </p>

        <ul className="space-y-1.5 text-xs text-ink-secondary">
          {positives.map((p) => (
            <li key={p} className="flex items-start gap-2">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" />
              {p}
            </li>
          ))}
          {negatives.map((n) => (
            <li key={n} className="flex items-start gap-2">
              <X className="mt-0.5 h-3.5 w-3.5 shrink-0 text-danger" />
              {n}
            </li>
          ))}
          {positives.length === 0 && negatives.length === 0 && (
            <li className="text-ink-muted">No signals surfaced</li>
          )}
        </ul>
      </CardContent>
    </Card>
  );
}
