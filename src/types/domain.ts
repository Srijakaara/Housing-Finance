export type Persona =
  | "operational"
  | "domain-lead"
  | "executive"
  | "auditor"
  | "admin";

export type Pillar = "avm" | "title" | "forgery" | "memory";

export type CaseStatus =
  | "pending"
  | "escalated"
  | "approved"
  | "auto_approved"
  | "rejected"
  | "returned";

export type DecisionAction =
  | "approve"
  | "reject"
  | "escalate"
  | "override"
  | "return"
  | "request_evidence"
  | "final_decision";

export type RiskBand = "low" | "medium" | "high";

export interface TimelineEvent {
  id: string;
  label: string;
  detail: string;
  timestamp: string;
  actor: string;
  kind: "system" | "ai" | "human";
}

export interface Borrower {
  id: string;
  name: string;
  segment: "salaried" | "self_employed" | "thin_file";
  cibilScore: number;
}

export interface PropertyRef {
  id: string;
  addressLine: string;
  microMarket: string;
  city: string;
  state: string;
  propertyType: "apartment" | "independent_house" | "plot" | "villa";
}

export interface AvmResult {
  modelValue: number;
  valuerFigure: number;
  variancePct: number;
  confidence: number; // 0-1
  comps: { address: string; saleValue: number; distanceKm: number }[];
  registrySignals: string[];
  satelliteFactors: string[];
  modelVersion: string;
}

export interface TitleChainEntry {
  owner: string;
  fromYear: number;
  toYear: number | "present";
  instrument: string;
}

export interface TitleReviewResult {
  chain: TitleChainEntry[];
  encumbrances: string[];
  redFlags: string[];
  confidence: number;
  modelVersion: string;
}

export interface ForgerySignal {
  signal: string;
  severity: RiskBand;
  detail: string;
}

export interface ForgeryResult {
  riskScore: number; // 0-1, higher = more suspicious
  signals: ForgerySignal[];
  confidence: number;
  modelVersion: string;
}

export interface MemoryRecord {
  microMarket: string;
  priorValuations: number;
  avgVariancePct: number;
  lastUpdated: string;
  notableCases: { summary: string; outcome: string }[];
}

export interface LoanApplication {
  id: string;
  borrower: Borrower;
  property: PropertyRef;
  loanAmount: number;
  requestedLtv: number;
  submittedAt: string;
  status: CaseStatus;
  priority: "critical" | "high" | "normal";
  flagged: boolean; // safety-gate: always HITL
  avm: AvmResult;
  title: TitleReviewResult;
  forgery: ForgeryResult;
  memory: MemoryRecord;
  aiRecommendation: "approve" | "reject" | "escalate";
  aiConfidence: number;
  assignedTo?: Persona;
}

export interface DecisionRecord {
  id: string;
  applicationId: string;
  pillar: Pillar | "unified";
  timestamp: string;
  actor: Persona;
  actorName: string;
  action: DecisionAction;
  aiRecommendation: string;
  confidence: number;
  modelVersion: string;
  rationale: string[];
  overrideReasonCode?: string;
  overrideNote?: string;
  priorDecisionId?: string; // for escalation chains
}

export interface ModelCard {
  pillar: Pillar;
  name: string;
  modelClass: string;
  version: string;
  shadowGate: { threshold: number; actual: number; pass: boolean };
  productionGate: { threshold: number; actual: number; pass: boolean };
  biasReport: { cohort: string; parity: number }[];
  rollbackPlan: string;
  lastReleased: string;
  signOffs: string[];
}

export interface AutonomyEnvelope {
  segment: Borrower["segment"];
  valueBand: string;
  maxLtvForAuto: number;
  minConfidenceForAuto: number;
  alwaysHitl: boolean;
}

export interface Integration {
  name: string;
  status: "connected" | "degraded" | "offline";
  mechanism: string;
  lastSync: string;
}

export interface PlatformUser {
  id: string;
  name: string;
  email: string;
  persona: Persona;
  lastLogin: string;
  status: "active" | "suspended";
}

export interface FeatureFlag {
  key: string;
  label: string;
  week: string;
  enabled: boolean;
  description: string;
}

export interface KpiPoint {
  week: string;
  value: number;
}

export interface KpiDefinition {
  key: string;
  label: string;
  baseline: number;
  target: number;
  unit: string;
  direction: "down" | "up";
  series: KpiPoint[];
}
