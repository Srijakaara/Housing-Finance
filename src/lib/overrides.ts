import type { DecisionAction, DecisionRecord, LoanApplication } from "@/types/domain";

/** Normalises a recorded human action onto the AI's approve/reject/escalate vocabulary. */
export function actionToRecommendation(action: DecisionAction): "approve" | "reject" | "escalate" | null {
  switch (action) {
    case "approve":
    case "final_decision":
      return "approve";
    case "reject":
      return "reject";
    case "escalate":
    case "request_evidence":
    case "return":
      return "escalate";
    default:
      return null; // "override" is always a divergence by definition
  }
}

/** A case is "overridden" when the human's final action diverges from what the AI recommended. */
export function isOverridden(app: LoanApplication, decision: DecisionRecord | undefined): boolean {
  if (!decision) return false;
  const normalized = actionToRecommendation(decision.action);
  return normalized === null || normalized !== app.aiRecommendation;
}

export function latestDecisionByCase(decisions: DecisionRecord[]): Map<string, DecisionRecord> {
  const map = new Map<string, DecisionRecord>();
  for (const d of decisions) {
    const existing = map.get(d.applicationId);
    if (!existing || d.timestamp > existing.timestamp) map.set(d.applicationId, d);
  }
  return map;
}
