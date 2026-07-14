import type { LoanApplication } from "@/types/domain";

/**
 * Fixed safety gate (Blueprint §7.1): high-value / flagged cases always route
 * to human review regardless of confidence. Otherwise, high confidence + low
 * risk routes to the automatic path.
 */
export function routeDecision(app: LoanApplication): "automatic" | "human_review" {
  if (app.flagged) return "human_review";
  if (app.aiConfidence >= 0.92 && app.aiRecommendation === "approve") return "automatic";
  return "human_review";
}
