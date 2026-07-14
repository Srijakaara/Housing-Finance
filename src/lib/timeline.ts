import type { DecisionRecord, LoanApplication, TimelineEvent } from "@/types/domain";

const DECISION_LABEL: Record<DecisionRecord["action"], string> = {
  approve: "Case approved",
  reject: "Case rejected",
  escalate: "Escalated to Domain Lead",
  override: "AI recommendation overridden",
  return: "Returned to Operational",
  request_evidence: "Additional evidence requested",
  final_decision: "Final decision recorded",
};

function offsetIso(base: string, minutes: number) {
  return new Date(new Date(base).getTime() + minutes * 60_000).toISOString();
}

/**
 * Synthesises the full case lifecycle — submission, each AI pillar completing
 * its assessment, then every recorded human decision in order — into a single
 * timeline shared by every workbench and the Auditor Replay.
 */
export function buildCaseTimeline(app: LoanApplication, decisions: DecisionRecord[]): TimelineEvent[] {
  const events: TimelineEvent[] = [
    {
      id: `${app.id}-submitted`,
      label: "Application submitted",
      detail: `Home loan application created for ${app.property.addressLine}, ${app.property.microMarket}.`,
      timestamp: app.submittedAt,
      actor: app.borrower.name,
      kind: "system",
    },
    {
      id: `${app.id}-intake`,
      label: "Intake readiness confirmed",
      detail: "Registry, transaction comps, satellite imagery, and title documents ingested into Compounding Memory.",
      timestamp: offsetIso(app.submittedAt, 2),
      actor: "Ingestion Pipeline",
      kind: "system",
    },
    {
      id: `${app.id}-avm`,
      label: "Automated Valuation Model completed",
      detail: `Model value ₹${app.avm.modelValue.toLocaleString("en-IN")} vs valuer ₹${app.avm.valuerFigure.toLocaleString("en-IN")} (${app.avm.variancePct > 0 ? "+" : ""}${app.avm.variancePct}% variance).`,
      timestamp: offsetIso(app.submittedAt, 6),
      actor: `AVM · ${app.avm.modelVersion}`,
      kind: "ai",
    },
    {
      id: `${app.id}-title`,
      label: "Title Document AI completed",
      detail: `${app.title.redFlags.length} red flag(s) found in ownership chain across ${app.title.chain.length} instrument(s).`,
      timestamp: offsetIso(app.submittedAt, 10),
      actor: `Title Document AI · ${app.title.modelVersion}`,
      kind: "ai",
    },
    {
      id: `${app.id}-forgery`,
      label: "Document Forgery Detection completed",
      detail: `Risk score ${Math.round(app.forgery.riskScore * 100)}% across ${app.forgery.signals.length} signal(s) evaluated.`,
      timestamp: offsetIso(app.submittedAt, 13),
      actor: `Forgery Detection · ${app.forgery.modelVersion}`,
      kind: "ai",
    },
    {
      id: `${app.id}-memory`,
      label: "Property Memory enriched",
      detail: `Cross-referenced against ${app.memory.priorValuations} prior valuations in ${app.memory.microMarket}.`,
      timestamp: offsetIso(app.submittedAt, 15),
      actor: "Property Memory",
      kind: "ai",
    },
    {
      id: `${app.id}-recommendation`,
      label: "AI decision proposed",
      detail: `Recommended to ${app.aiRecommendation} at ${Math.round(app.aiConfidence * 100)}% confidence.${app.flagged ? " Routed to human review — safety gate." : ""}`,
      timestamp: offsetIso(app.submittedAt, 16),
      actor: "Decision Engine",
      kind: "ai",
    },
  ];

  const sortedDecisions = [...decisions].sort((a, b) => a.timestamp.localeCompare(b.timestamp));
  for (const d of sortedDecisions) {
    events.push({
      id: d.id,
      label: DECISION_LABEL[d.action],
      detail: d.overrideNote || (d.overrideReasonCode ? `Reason: ${d.overrideReasonCode.replace(/_/g, " ")}` : `AI recommended ${d.aiRecommendation} at ${Math.round(d.confidence * 100)}% confidence.`),
      timestamp: d.timestamp,
      actor: d.actorName,
      kind: d.actorName === "Automated Decision Engine" ? "ai" : "human",
    });
  }

  return events.sort((a, b) => a.timestamp.localeCompare(b.timestamp));
}
