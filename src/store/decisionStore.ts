import { create } from "zustand";
import { persist } from "zustand/middleware";
import { generateApplications } from "@/data/seed";
import type {
  LoanApplication,
  DecisionRecord,
  DecisionAction,
  Persona,
  CaseStatus,
} from "@/types/domain";
import { PERSONA_NAMES } from "@/store/authStore";

interface DecisionState {
  applications: LoanApplication[];
  decisions: DecisionRecord[];
  recordDecision: (params: {
    applicationId: string;
    actor: Persona;
    action: DecisionAction;
    overrideReasonCode?: string;
    overrideNote?: string;
  }) => void;
  resetDemoData: () => void;
}

function nextStatus(current: CaseStatus, action: DecisionAction): CaseStatus {
  switch (action) {
    case "approve":
    case "final_decision":
      return "approved";
    case "reject":
      return "rejected";
    case "escalate":
      return "escalated";
    case "return":
      return "pending";
    case "request_evidence":
      return "escalated";
    case "override":
      return "approved";
    default:
      return current;
  }
}

function buildRationale(app: LoanApplication): string[] {
  const lines: string[] = [
    `AVM: model value ₹${app.avm.modelValue.toLocaleString("en-IN")} vs valuer ₹${app.avm.valuerFigure.toLocaleString("en-IN")} (${app.avm.variancePct > 0 ? "+" : ""}${app.avm.variancePct}% variance)`,
    `Title AI: ${app.title.redFlags.length} red flag(s) in ownership chain`,
    `Forgery: risk score ${(app.forgery.riskScore * 100).toFixed(0)}%, ${app.forgery.signals.length} signal(s) triggered`,
    `Property Memory: ${app.memory.priorValuations} prior valuations in ${app.memory.microMarket}, avg variance ${app.memory.avgVariancePct}%`,
  ];
  return lines;
}

function seedDecisions(apps: LoanApplication[]): DecisionRecord[] {
  const records: DecisionRecord[] = [];
  apps.forEach((app, i) => {
    if (app.status === "pending") return;
    const isAuto = app.status === "auto_approved";
    const actor: Persona = app.status === "escalated" ? "domain-lead" : "operational";
    const action: DecisionAction =
      app.status === "approved" || isAuto
        ? "approve"
        : app.status === "rejected"
          ? "reject"
          : app.status === "escalated"
            ? "escalate"
            : "approve";
    records.push({
      id: `DEC-${5000 + i}`,
      applicationId: app.id,
      pillar: "unified",
      timestamp: new Date(Date.now() - (i % 6) * 3600_000).toISOString(),
      actor,
      actorName: isAuto ? "Automated Decision Engine" : PERSONA_NAMES[actor],
      action,
      aiRecommendation: app.aiRecommendation,
      confidence: app.aiConfidence,
      modelVersion: app.avm.modelVersion,
      rationale: buildRationale(app),
    });
  });
  return records;
}

function seedState() {
  const applications = generateApplications();
  const decisions = seedDecisions(applications);
  return { applications, decisions };
}

export const useDecisionStore = create<DecisionState>()(
  persist(
    (set, get) => ({
      ...seedState(),
      recordDecision: ({ applicationId, actor, action, overrideReasonCode, overrideNote }) => {
        const app = get().applications.find((a) => a.id === applicationId);
        if (!app) return;

        const record: DecisionRecord = {
          id: `DEC-${Date.now()}`,
          applicationId,
          pillar: "unified",
          timestamp: new Date().toISOString(),
          actor,
          actorName: PERSONA_NAMES[actor],
          action,
          aiRecommendation: app.aiRecommendation,
          confidence: app.aiConfidence,
          modelVersion: app.avm.modelVersion,
          rationale: buildRationale(app),
          overrideReasonCode,
          overrideNote,
        };

        set((state) => ({
          decisions: [record, ...state.decisions],
          applications: state.applications.map((a) =>
            a.id === applicationId
              ? { ...a, status: nextStatus(a.status, action), assignedTo: actor }
              : a
          ),
        }));
      },
      resetDemoData: () => set(seedState()),
    }),
    { name: "nexus-decisions-v2" }
  )
);
