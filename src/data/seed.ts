import type {
  LoanApplication,
  Borrower,
  PropertyRef,
  CaseStatus,
  ModelCard,
  Integration,
  FeatureFlag,
  AutonomyEnvelope,
  KpiDefinition,
  RiskBand,
  PlatformUser,
} from "@/types/domain";

const MICRO_MARKETS = [
  { name: "Anna Nagar", city: "Chennai", state: "Tamil Nadu" },
  { name: "Velachery", city: "Chennai", state: "Tamil Nadu" },
  { name: "OMR Sholinganallur", city: "Chennai", state: "Tamil Nadu" },
  { name: "Adyar", city: "Chennai", state: "Tamil Nadu" },
  { name: "Perungudi", city: "Chennai", state: "Tamil Nadu" },
  { name: "Peelamedu", city: "Coimbatore", state: "Tamil Nadu" },
  { name: "RS Puram", city: "Coimbatore", state: "Tamil Nadu" },
  { name: "KK Nagar", city: "Madurai", state: "Tamil Nadu" },
  { name: "Salem Steel Plant Rd", city: "Salem", state: "Tamil Nadu" },
  { name: "Thillai Nagar", city: "Tiruchirappalli", state: "Tamil Nadu" },
];

const FIRST_NAMES = [
  "Arjun", "Priya", "Karthik", "Divya", "Suresh", "Lakshmi", "Vijay", "Meera",
  "Ganesh", "Anitha", "Ramesh", "Kavya", "Senthil", "Deepa", "Mohan", "Nithya",
  "Bala", "Shanthi", "Prakash", "Revathi",
];
const LAST_NAMES = [
  "Krishnan", "Raman", "Subramaniam", "Iyer", "Pillai", "Nair", "Chettiar",
  "Murugan", "Venkatesh", "Rajendran",
];

const REGISTRY_SIGNALS = [
  "Registry entry matches sub-registrar records",
  "Guideline value within 8% of transacted comps",
  "Stamp duty payment verified",
  "No pending mutation flags",
];
const SATELLITE_FACTORS = [
  "Proximity to arterial road (<500m)",
  "Green cover index above locality median",
  "No visible unauthorised construction",
  "Flood-risk zone: low",
  "Metro corridor within 2km",
];
const ENCUMBRANCE_SAMPLES = [
  "No active encumbrances found",
  "Bank lien cleared as of last EC",
  "Prior mortgage discharged (2019)",
];
const RED_FLAG_SAMPLES = [
  "Gap in ownership chain (2011-2013)",
  "Encumbrance certificate shows unresolved lien",
  "Survey number mismatch with registry",
  "Power-of-attorney sale — additional verification recommended",
];
const FORGERY_SIGNAL_LIBRARY: { signal: string; detail: string }[] = [
  { signal: "Stamp paper serial anomaly", detail: "Serial range inconsistent with issuing SRO for stated date" },
  { signal: "Font/ink inconsistency", detail: "OCR detects mismatched font kerning in registration seal block" },
  { signal: "Signature deviation", detail: "Signature stroke pattern deviates from historical specimen on file" },
  { signal: "Metadata tampering", detail: "PDF metadata shows modification after purported notarisation date" },
  { signal: "Duplicate document hash", detail: "Perceptual hash matches a previously flagged submission" },
];

function pick<T>(arr: T[], seed: number): T {
  return arr[seed % arr.length];
}

function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateApplications(count = 48): LoanApplication[] {
  const rng = mulberry32(42);
  const apps: LoanApplication[] = [];

  for (let i = 0; i < count; i++) {
    const idx = i + 1;
    const market = pick(MICRO_MARKETS, Math.floor(rng() * 1000));
    const borrower: Borrower = {
      id: `BRW-${1000 + idx}`,
      name: `${pick(FIRST_NAMES, Math.floor(rng() * 1000))} ${pick(LAST_NAMES, Math.floor(rng() * 1000))}`,
      segment: pick(["salaried", "self_employed", "thin_file"], Math.floor(rng() * 1000)),
      cibilScore: 640 + Math.floor(rng() * 190),
    };
    const property: PropertyRef = {
      id: `PROP-${2000 + idx}`,
      addressLine: `${10 + Math.floor(rng() * 90)}, ${market.name} Main Road`,
      microMarket: market.name,
      city: market.city,
      state: market.state,
      propertyType: pick(["apartment", "independent_house", "plot", "villa"], Math.floor(rng() * 1000)),
    };

    const valuerFigure = 3500000 + Math.floor(rng() * 9000000);
    const varianceSign = rng() > 0.5 ? 1 : -1;
    const variancePct = +(varianceSign * (rng() * 16 + 1)).toFixed(1);
    const modelValue = Math.round(valuerFigure * (1 + variancePct / 100));
    const avmConfidence = +(0.78 + rng() * 0.2).toFixed(2);

    const hasRedFlag = rng() < 0.28;
    const titleConfidence = +(0.8 + rng() * 0.18).toFixed(2);

    const forgeryRisk = +(rng() * (hasRedFlag ? 0.9 : 0.4)).toFixed(2);
    const forgerySignalCount = forgeryRisk > 0.55 ? 2 : forgeryRisk > 0.3 ? 1 : 0;
    const forgerySignals = Array.from({ length: forgerySignalCount }, (_, k) =>
      pick(FORGERY_SIGNAL_LIBRARY, Math.floor(rng() * 1000) + k)
    ).map((s) => ({
      ...s,
      severity: (forgeryRisk > 0.65 ? "high" : forgeryRisk > 0.35 ? "medium" : "low") as RiskBand,
    }));

    const loanAmount = Math.round(modelValue * (0.6 + rng() * 0.25));
    const requestedLtv = +((loanAmount / modelValue) * 100).toFixed(1);
    const flagged = requestedLtv > 78 || forgeryRisk > 0.55 || Math.abs(variancePct) > 12;

    const aiConfidence = +(
      (avmConfidence + titleConfidence + (1 - forgeryRisk)) / 3
    ).toFixed(2);

    let aiRecommendation: LoanApplication["aiRecommendation"] = "approve";
    if (forgeryRisk > 0.6 || (hasRedFlag && titleConfidence < 0.85)) aiRecommendation = "reject";
    else if (flagged || aiConfidence < 0.88) aiRecommendation = "escalate";

    let status: CaseStatus = "pending";
    let priority: LoanApplication["priority"] = "normal";
    if (flagged) priority = "critical";
    else if (Math.abs(variancePct) > 8 || forgeryRisk > 0.3) priority = "high";

    // seed a spread of statuses so every workspace has something to show
    const autoEligible = !flagged && aiConfidence >= 0.92 && aiRecommendation === "approve";
    if (i % 7 === 0) status = "escalated";
    else if (autoEligible && i % 4 === 0) status = "auto_approved";
    else if (i % 11 === 0) status = "approved";
    else if (i % 13 === 0) status = "rejected";

    apps.push({
      id: `APP-${3000 + idx}`,
      borrower,
      property,
      loanAmount,
      requestedLtv,
      submittedAt: new Date(Date.now() - Math.floor(rng() * 9) * 86400000).toISOString(),
      status,
      priority,
      flagged,
      aiRecommendation,
      aiConfidence,
      avm: {
        modelValue,
        valuerFigure,
        variancePct,
        confidence: avmConfidence,
        comps: Array.from({ length: 3 }, (_, k) => ({
          address: `${5 + k * 3}, ${market.name} Cross St`,
          saleValue: Math.round(modelValue * (0.94 + rng() * 0.12)),
          distanceKm: +(0.3 + rng() * 2.2).toFixed(1),
        })),
        registrySignals: REGISTRY_SIGNALS.slice(0, 2 + Math.floor(rng() * 2)),
        satelliteFactors: SATELLITE_FACTORS.slice(0, 2 + Math.floor(rng() * 3)),
        modelVersion: "avm-v2.3.1",
      },
      title: {
        chain: [
          { owner: `${pick(LAST_NAMES, idx)} Family Trust`, fromYear: 1998, toYear: 2011, instrument: "Sale Deed" },
          { owner: borrower.name, fromYear: 2011, toYear: "present", instrument: "Sale Deed + Registration" },
        ],
        encumbrances: hasRedFlag ? [ENCUMBRANCE_SAMPLES[2]] : [ENCUMBRANCE_SAMPLES[0]],
        redFlags: hasRedFlag ? [pick(RED_FLAG_SAMPLES, idx)] : [],
        confidence: titleConfidence,
        modelVersion: "title-nlp-v1.8.0",
      },
      forgery: {
        riskScore: forgeryRisk,
        signals: forgerySignals,
        confidence: +(0.85 + rng() * 0.13).toFixed(2),
        modelVersion: "forgery-detect-v3.1.0",
      },
      memory: {
        microMarket: market.name,
        priorValuations: 40 + Math.floor(rng() * 400),
        avgVariancePct: +(3 + rng() * 6).toFixed(1),
        lastUpdated: new Date(Date.now() - Math.floor(rng() * 5) * 86400000).toISOString(),
        notableCases: [
          { summary: "Similar apartment, same block, Q2 valuation", outcome: "Approved, 4.1% variance" },
          { summary: "Encumbrance flagged on adjacent plot", outcome: "Escalated, resolved after 3 days" },
        ],
      },
    });
  }

  return apps;
}

export const MODEL_CARDS: ModelCard[] = [
  {
    pillar: "avm",
    name: "Automated Valuation Model",
    modelClass: "Gradient-boosted ensemble + LLM feature extraction",
    version: "avm-v2.3.1",
    shadowGate: { threshold: 0.88, actual: 0.91, pass: true },
    productionGate: { threshold: 0.92, actual: 0.93, pass: true },
    biasReport: [
      { cohort: "Thin-file borrowers", parity: 0.97 },
      { cohort: "Tier-3/4 micro-markets", parity: 0.95 },
    ],
    rollbackPlan: "Revert to avm-v2.2.4 via model registry pin; HITL routes 100% during rollback window.",
    lastReleased: "2026-06-02",
    signOffs: ["Operating Council", "AI Safety Cell"],
  },
  {
    pillar: "title",
    name: "Title Document AI",
    modelClass: "OCR + fine-tuned legal-NLP LLM",
    version: "title-nlp-v1.8.0",
    shadowGate: { threshold: 0.88, actual: 0.89, pass: true },
    productionGate: { threshold: 0.92, actual: 0.9, pass: false },
    biasReport: [{ cohort: "Co-lending partner files", parity: 0.94 }],
    rollbackPlan: "Revert to title-nlp-v1.7.2; all title opinions route to empanelled lawyer during rollback.",
    lastReleased: "2026-05-20",
    signOffs: ["Domain & Compliance Board"],
  },
  {
    pillar: "forgery",
    name: "Document Forgery Detection",
    modelClass: "Multi-signal classifier (image forensics + metadata + NLP)",
    version: "forgery-detect-v3.1.0",
    shadowGate: { threshold: 0.88, actual: 0.94, pass: true },
    productionGate: { threshold: 0.92, actual: 0.95, pass: true },
    biasReport: [{ cohort: "Scanned vs. digital-native docs", parity: 0.96 }],
    rollbackPlan: "Revert to forgery-detect-v3.0.2; flagged-segment safety gate remains fixed regardless.",
    lastReleased: "2026-06-10",
    signOffs: ["Operating Council", "Domain & Compliance Board", "AI Safety Cell"],
  },
  {
    pillar: "memory",
    name: "Property Memory",
    modelClass: "Knowledge graph + embedding retrieval (pgvector + Neo4j)",
    version: "memory-graph-v1.2.0",
    shadowGate: { threshold: 0.88, actual: 0.9, pass: true },
    productionGate: { threshold: 0.92, actual: 0.92, pass: true },
    biasReport: [{ cohort: "Newly-covered micro-markets", parity: 0.91 }],
    rollbackPlan: "Freeze graph writes, revert retrieval index to last weekly snapshot.",
    lastReleased: "2026-06-08",
    signOffs: ["AI Safety Cell"],
  },
];

export const INTEGRATIONS: Integration[] = [
  { name: "Nucleus FinnOne (LOS/LMS)", status: "connected", mechanism: "REST + event stream", lastSync: "2 min ago" },
  { name: "Registry data providers", status: "connected", mechanism: "Daily batch + file-drop", lastSync: "6 hrs ago" },
  { name: "Satellite-imagery vendors", status: "connected", mechanism: "REST API", lastSync: "18 hrs ago" },
  { name: "Legal-research platforms", status: "degraded", mechanism: "REST API", lastSync: "1 day ago" },
  { name: "DocuSign", status: "connected", mechanism: "REST + webhook", lastSync: "12 min ago" },
];

export const PLATFORM_USERS: PlatformUser[] = [
  { id: "USR-1001", name: "Kavya Subramaniam", email: "kavya.subramaniam@nexuscommercial.in", persona: "operational", lastLogin: "2026-07-14T10:26:00.000Z", status: "active" },
  { id: "USR-1002", name: "Senthil Murugan", email: "senthil.murugan@nexuscommercial.in", persona: "operational", lastLogin: "2026-07-14T09:48:00.000Z", status: "active" },
  { id: "USR-1003", name: "Ramesh Iyer", email: "ramesh.iyer@nexuscommercial.in", persona: "domain-lead", lastLogin: "2026-07-14T10:02:00.000Z", status: "active" },
  { id: "USR-1004", name: "Lakshmi Krishnan", email: "lakshmi.krishnan@nexuscommercial.in", persona: "executive", lastLogin: "2026-07-13T18:15:00.000Z", status: "active" },
  { id: "USR-1005", name: "Deepa Nair", email: "deepa.nair@nexuscommercial.in", persona: "auditor", lastLogin: "2026-07-14T08:31:00.000Z", status: "active" },
  { id: "USR-1006", name: "Arjun Krishnan", email: "arjun.krishnan@nexuscommercial.in", persona: "admin", lastLogin: "2026-07-14T07:55:00.000Z", status: "active" },
];

export const FEATURE_FLAGS: FeatureFlag[] = [
  { key: "shadow_avm_title", label: "AVM + Title models in shadow", week: "W5", enabled: true, description: "Historical shadow scoring on a subset of integrations." },
  { key: "shadow_all_pillars", label: "Remaining pillars in shadow", week: "W6", enabled: true, description: "Forgery + Memory join shadow mode; exception flows drafted." },
  { key: "shadow_live_traffic", label: "All capabilities shadow on live traffic", week: "W7", enabled: true, description: "Zero live-side action; full observability." },
  { key: "user_console_live", label: "User console live", week: "W8", enabled: true, description: "Users approve AI proposals with override capture." },
  { key: "production_band_cutover", label: "Production-band cut-over", week: "W9", enabled: false, description: "Bounded volume slice; narrow autonomy envelope." },
  { key: "production_band_expanded", label: "Production-band expanded", week: "W10", enabled: false, description: "Expanded where safe; demo + acceptance gate." },
];

export const AUTONOMY_ENVELOPES: AutonomyEnvelope[] = [
  { segment: "salaried", valueBand: "< ₹50L", maxLtvForAuto: 75, minConfidenceForAuto: 0.92, alwaysHitl: false },
  { segment: "salaried", valueBand: "₹50L - ₹1Cr", maxLtvForAuto: 70, minConfidenceForAuto: 0.94, alwaysHitl: false },
  { segment: "self_employed", valueBand: "< ₹50L", maxLtvForAuto: 65, minConfidenceForAuto: 0.94, alwaysHitl: false },
  { segment: "self_employed", valueBand: "₹50L - ₹1Cr", maxLtvForAuto: 60, minConfidenceForAuto: 0.96, alwaysHitl: false },
  { segment: "thin_file", valueBand: "Any", maxLtvForAuto: 0, minConfidenceForAuto: 1, alwaysHitl: true },
];

function series(baseline: number, target: number, direction: "up" | "down"): { week: string; value: number }[] {
  const weeks = ["W5", "W6", "W7", "W8", "W9", "W10"];
  return weeks.map((week, i) => {
    const t = i / (weeks.length - 1);
    const eased = 1 - Math.pow(1 - t, 2);
    const value = baseline + (target - baseline) * eased;
    return { week, value: direction === "down" ? +value.toFixed(1) : +value.toFixed(1) };
  });
}

export const KPI_DEFINITIONS: KpiDefinition[] = [
  { key: "valuation_variance", label: "Valuation variance across valuers", baseline: 15, target: 5, unit: "%", direction: "down", series: series(15, 5.4, "down") },
  { key: "title_review_cycle", label: "Title-review cycle", baseline: 8, target: 2, unit: "days", direction: "down", series: series(8, 2.2, "down") },
  { key: "forgery_detection", label: "Document-forgery detection rate", baseline: 0, target: 45, unit: "% uplift", direction: "up", series: series(0, 43, "up") },
  { key: "disbursement_cycle", label: "Home-loan disbursement cycle", baseline: 18, target: 7, unit: "days", direction: "down", series: series(18, 7.6, "down") },
  { key: "npa", label: "NPA in HFC book", baseline: 0, target: -20, unit: "bps", direction: "down", series: series(0, -18, "down") },
];
