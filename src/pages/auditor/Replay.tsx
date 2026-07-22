import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, FileClock, Fingerprint, Lock } from "lucide-react";
import { useDecisionStore } from "@/store/decisionStore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { ConfidenceBadge } from "@/components/ui/ConfidenceBadge";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Chip } from "@/components/ui/Chip";
import { CaseEvidence } from "@/components/workbench/CaseEvidence";
import { CaseTimeline } from "@/components/workbench/CaseTimeline";
import { Button } from "@/components/ui/Button";
import { buildCaseTimeline } from "@/lib/timeline";

export function ReplayPage() {
  const { decisionId } = useParams<{ decisionId: string }>();
  const navigate = useNavigate();
  const decisions = useDecisionStore((s) => s.decisions);
  const applications = useDecisionStore((s) => s.applications);

  const decision = decisions.find((d) => d.id === decisionId);
  const app = decision ? applications.find((a) => a.id === decision.applicationId) : undefined;

  if (!decision || !app) {
    return (
      <div className="p-6 text-center text-sm text-ink-muted">
        Decision record not found. <Button variant="ghost" onClick={() => navigate("/app/auditor")}>Back to console</Button>
      </div>
    );
  }

  const relatedDecisions = decisions
    .filter((d) => d.applicationId === app.id)
    .sort((a, b) => a.timestamp.localeCompare(b.timestamp));

  return (
    <div className="space-y-4">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-xs font-medium text-ink-muted hover:text-ink">
        <ArrowLeft className="h-3.5 w-3.5" /> Back
      </button>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-navy-600" />
            <CardTitle className="text-base">Replay — {decision.id}</CardTitle>
          </div>
          <Chip tone="neutral">Read-only reconstruction</Chip>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <p className="text-xs text-ink-muted">Case</p>
            <p className="text-sm font-semibold text-ink">{app.id}</p>
          </div>
          <div>
            <p className="text-xs text-ink-muted">Borrower</p>
            <p className="text-sm font-semibold text-ink">{app.borrower.name}</p>
          </div>
          <div>
            <p className="text-xs text-ink-muted">Actor</p>
            <p className="text-sm font-semibold text-ink">{decision.actorName}</p>
          </div>
          <div>
            <p className="text-xs text-ink-muted">Timestamp</p>
            <p className="text-sm font-semibold text-ink">{new Date(decision.timestamp).toLocaleString()}</p>
          </div>
          <div>
            <p className="text-xs text-ink-muted">Case status</p>
            <StatusBadge status={app.status} />
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><FileClock className="h-4 w-4" /> Case Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <CaseTimeline events={buildCaseTimeline(app, relatedDecisions)} />
            </CardContent>
          </Card>

          <CaseEvidence app={app} />
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Fingerprint className="h-4 w-4" /> Decision Record</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div className="flex justify-between">
                <span className="text-ink-muted">AI recommendation</span>
                <span className="font-medium capitalize text-ink">{decision.aiRecommendation}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">Confidence</span>
                <ConfidenceBadge confidence={decision.confidence} />
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">Model version</span>
                <span className="font-mono-nums text-ink">{decision.modelVersion}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">Decision version</span>
                <span className="font-mono-nums text-ink">{decision.id}</span>
              </div>
              <div>
                <p className="mb-1 text-ink-muted">Rationale</p>
                <ul className="space-y-1">
                  {decision.rationale.map((r) => (
                    <li key={r} className="rounded-md bg-surface-sunken px-2 py-1 text-ink-secondary">{r}</li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
