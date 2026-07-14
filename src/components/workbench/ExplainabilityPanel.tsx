import { AlertTriangle, Check, CheckCircle2, TrendingDown, X } from "lucide-react";
import type { LoanApplication } from "@/types/domain";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { ConfidenceBadge } from "@/components/ui/ConfidenceBadge";
import { Chip } from "@/components/ui/Chip";

export function ExplainabilityPanel({ app }: { app: LoanApplication }) {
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
        <div className="flex items-center justify-between rounded-lg bg-surface-sunken px-3 py-2">
          <span className="text-xs font-medium text-ink-muted">AI recommends</span>
          <Chip tone={app.aiRecommendation === "approve" ? "success" : app.aiRecommendation === "reject" ? "danger" : "warning"}>
            {app.aiRecommendation === "approve" && <CheckCircle2 className="h-3 w-3" />}
            {app.aiRecommendation === "reject" && <TrendingDown className="h-3 w-3" />}
            {app.aiRecommendation === "escalate" && <AlertTriangle className="h-3 w-3" />}
            {app.aiRecommendation.charAt(0).toUpperCase() + app.aiRecommendation.slice(1)}
          </Chip>
        </div>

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
