import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Cpu,
  Database,
  FileText,
  Landmark,
  Layers,
  Network,
  ScanSearch,
  Shield,
  ShieldCheck,
  Satellite,
  FileSignature,
  Fingerprint,
  Gauge,
  BookOpen,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";

const PILLARS = [
  {
    tag: "PILLAR 1",
    icon: Landmark,
    name: "Automated Valuation Model",
    desc: "Micro-market, hyper-local AVM combining registry data, transaction comps, satellite imagery, and local factors.",
    points: ["Registry data fusion", "Transaction comps analysis", "Satellite imagery signals", "Confidence-scored valuation"],
  },
  {
    tag: "PILLAR 2",
    icon: FileText,
    name: "Title Document AI",
    desc: "OCR + legal NLP extracting ownership chain, encumbrances, and red flags from title documents.",
    points: ["OCR + legal NLP extraction", "Ownership chain mapping", "Encumbrance detection", "Red-flag surfacing"],
  },
  {
    tag: "PILLAR 3",
    icon: ScanSearch,
    name: "Document Forgery Detection",
    desc: "Multi-signal forgery detection on sale deeds, encumbrance certificates, and property-tax receipts.",
    points: ["Stamp & seal verification", "Signature deviation analysis", "Metadata tamper checks", "Multi-signal risk scoring"],
  },
  {
    tag: "PILLAR 4",
    icon: Network,
    name: "Property Memory",
    desc: "Every valuation, outcome, and legal review enriches the local-market knowledge graph.",
    points: ["Micro-market knowledge graph", "Valuation outcome tracking", "Local-market pattern learning", "Weekly compounding signal"],
  },
];

const DATA_RESOURCES = [
  { icon: Landmark, name: "Nucleus FinnOne (LOS/LMS)", desc: "Loan origination & servicing system of record" },
  { icon: Database, name: "Registry Data Providers", desc: "State-wise property registry records" },
  { icon: Satellite, name: "Satellite-Imagery Vendors", desc: "Geo-spatial imagery & local-factor signals" },
  { icon: BookOpen, name: "Legal-Research Platforms", desc: "Case law & title precedent lookup" },
  { icon: FileSignature, name: "DocuSign", desc: "E-signature & document execution" },
  { icon: Gauge, name: "TransUnion CIBIL + Experian", desc: "Credit bureau history & scores" },
  { icon: Shield, name: "Account Aggregator", desc: "Consent-based bank statement & cashflow data" },
  { icon: Fingerprint, name: "Hunter Fraud Signals", desc: "Fraud-detection network signals" },
  { icon: Layers, name: "Compounding Memory", desc: "pgvector + OpenSearch + Neo4j micro-market graph" },
];

export function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-surface-sunken">
      <header className="border-b border-border bg-surface-raised">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between px-4 py-4 sm:px-8">
          <div className="flex items-center gap-2.5">
            <div className="grid h-9 w-9 place-items-center rounded-md bg-navy-600 text-white">
              <Building2 className="h-4.5 w-4.5" />
            </div>
            <span className="text-base font-bold tracking-tight text-ink">Nexus PropertyIntel</span>
          </div>
          <Button size="lg" onClick={() => navigate("/roles")}>Sign In</Button>
        </div>
      </header>

      {/* Hero */}
      <section className="px-4 py-24 text-center sm:px-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-navy-50 px-3.5 py-1.5 text-xs font-medium text-navy-700">
          <Cpu className="h-4 w-4" /> AI-Powered Housing Finance & Property Intelligence — POC
        </span>
        <h1 className="mx-auto mt-7 max-w-4xl text-4xl font-bold tracking-tight text-ink sm:text-5xl">
          Faster, accurate, <span className="text-navy-600">human-governed</span> property decisions.
        </h1>
        <p className="mx-auto mt-6 max-w-3xl text-base text-ink-secondary">
          Automated Valuation, Title Document AI, Document Forgery Detection, and Property Memory — working
          together so every home-loan application moves faster while every decision stays explainable and
          auditable.
        </p>
      </section>

      {/* 4 Capability Pillars */}
      <section className="px-4 pb-24 sm:px-8">
        <div className="mx-auto max-w-[1600px] text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-navy-50 px-3.5 py-1.5 text-xs font-medium text-navy-700">
            <Layers className="h-4 w-4" /> 4 CAPABILITY PILLARS
          </span>
          <h2 className="mx-auto mt-5 max-w-3xl text-3xl font-bold tracking-tight text-ink">
            AI that serves every dimension of property intelligence
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm text-ink-secondary">
            Four integrated AI systems, each with its own model, each compounding value over time.
          </p>
        </div>

        <div className="mx-auto mt-12 grid max-w-[1600px] grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {PILLARS.map((p) => (
            <Card key={p.name} className="p-7">
              <CardContent className="p-0">
                <div className="flex items-center justify-between">
                  <div className="grid h-13 w-13 place-items-center rounded-lg bg-navy-50">
                    <p.icon className="h-6.5 w-6.5 text-navy-600" />
                  </div>
                  <span className="rounded-full border border-border px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-ink-muted">
                    {p.tag}
                  </span>
                </div>
                <p className="mt-5 text-base font-semibold text-ink">{p.name}</p>
                <p className="mt-2.5 text-xs leading-relaxed text-ink-muted">{p.desc}</p>
                <ul className="mt-5 space-y-2">
                  {p.points.map((pt) => (
                    <li key={pt} className="flex items-center gap-2 text-xs text-ink-secondary">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-success" />
                      {pt}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Data Resources */}
      <section className="px-4 pb-24 sm:px-8">
        <div className="mx-auto max-w-[1600px] text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-navy-50 px-3.5 py-1.5 text-xs font-medium text-navy-700">
            <Database className="h-4 w-4" /> DATA RESOURCES
          </span>
          <h2 className="mt-5 text-3xl font-bold tracking-tight text-ink">Data Resources</h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm text-ink-secondary">
            The systems and data sources we use to power this platform.
          </p>
        </div>

        <Card className="mx-auto mt-12 max-w-[1600px] p-8">
          <CardContent className="grid grid-cols-1 gap-5 p-0 sm:grid-cols-2 xl:grid-cols-3">
            {DATA_RESOURCES.map((d) => (
              <div key={d.name} className="flex items-start gap-4 rounded-lg border border-border bg-surface-sunken p-5">
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-md bg-navy-50">
                  <d.icon className="h-5.5 w-5.5 text-navy-600" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-ink">{d.name}</p>
                  <p className="mt-1 text-xs text-ink-muted">{d.desc}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      {/* CTA */}
      <section className="px-4 pb-20 text-center sm:px-8">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-xl bg-navy-600 text-white">
          <Cpu className="h-7 w-7" />
        </div>
        <h2 className="mt-6 text-3xl font-bold tracking-tight text-ink">Ready to see it live?</h2>
        <p className="mx-auto mt-4 max-w-2xl text-sm text-ink-secondary">
          Sign in as any of the demo personas and explore the full platform — Operational User, Domain Lead,
          Business Executive, Auditor, or Administrator. All mock data, zero setup.
        </p>
        <Button size="lg" className="mt-7 px-8" onClick={() => navigate("/roles")}>
          Sign In to Explore <ArrowRight className="h-4 w-4" />
        </Button>
      </section>

      <footer className="border-t border-border bg-surface-raised py-12 text-center">
        <div className="flex items-center justify-center gap-2.5">
          <div className="grid h-9 w-9 place-items-center rounded-md bg-navy-600 text-white">
            <Building2 className="h-4.5 w-4.5" />
          </div>
          <span className="text-base font-bold tracking-tight text-ink">Nexus PropertyIntel</span>
        </div>
        <p className="mt-2.5 text-sm text-ink-muted">AI-Powered Housing Finance & Property Intelligence Platform</p>
        <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-ink-muted">
          <ShieldCheck className="h-3.5 w-3.5" /> Kaara AI Use Case Build Factory · Hypothesis HYP-NB-004 · Confidential POC environment
        </p>
      </footer>
    </div>
  );
}
