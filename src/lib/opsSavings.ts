import type { LoanApplication } from "@/types/domain";

function seededRandom(id: string) {
  let seed = 0;
  for (let i = 0; i < id.length; i++) seed = (seed * 31 + id.charCodeAt(i)) | 0;
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface CaseTiming {
  withAiMinutes: number;
  withoutAiMinutes: number;
  savedMinutes: number;
  fullyAutomated: boolean;
}

/** Synthesises a per-case manual-vs-AI effort comparison from case complexity signals. */
export function computeCaseTiming(app: LoanApplication): CaseTiming {
  const rng = seededRandom(app.id);
  const complexity = Math.min(
    1,
    Math.abs(app.avm.variancePct) / 20 + app.forgery.riskScore * 0.6 + (app.title.redFlags.length > 0 ? 0.3 : 0)
  );
  const withoutAiMinutes = Math.round(480 + complexity * 2400 + rng() * 240);
  const fullyAutomated = app.status === "auto_approved";
  const withAiMinutes = fullyAutomated
    ? Math.round(20 + rng() * 60)
    : Math.round(withoutAiMinutes * (0.05 + rng() * 0.15));
  return { withAiMinutes, withoutAiMinutes, savedMinutes: withoutAiMinutes - withAiMinutes, fullyAutomated };
}

export function formatDuration(minutes: number): string {
  const mins = Math.max(0, Math.round(minutes));
  const days = Math.floor(mins / 1440);
  const hours = Math.floor((mins % 1440) / 60);
  const remMins = mins % 60;
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${remMins}m`;
  return `${remMins}m`;
}

export interface OperatorHoursSummary {
  totalHours: number;
  workingDays: number;
  autoResolved: { hours: number; count: number };
  aiAssisted: { hours: number; count: number };
}

export function computeOperatorHoursSaved(applications: LoanApplication[]): OperatorHoursSummary {
  const autoResolvedApps = applications.filter((a) => a.status === "auto_approved");
  const assistedApps = applications.filter((a) => a.status === "approved" || a.status === "rejected");

  const autoHours = autoResolvedApps.reduce((sum, a) => sum + computeCaseTiming(a).withoutAiMinutes, 0) / 60;
  const assistedHours = assistedApps.reduce((sum, a) => sum + computeCaseTiming(a).savedMinutes, 0) / 60;

  const totalHours = autoHours + assistedHours;
  return {
    totalHours,
    workingDays: totalHours / 8,
    autoResolved: { hours: autoHours, count: autoResolvedApps.length },
    aiAssisted: { hours: assistedHours, count: assistedApps.length },
  };
}
