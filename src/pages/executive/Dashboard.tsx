import { useMemo, useState } from "react";
import { KPI_DEFINITIONS } from "@/data/seed";
import { useDecisionStore } from "@/store/decisionStore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { KpiTile } from "@/components/ui/KpiTile";
import { KpiTrendChart } from "@/components/charts/KpiTrendChart";
import { PillarImpactChart } from "@/components/charts/PillarImpactChart";
import { CaseStatusChart } from "@/components/charts/CaseStatusChart";
import { OperatorHoursSavedCard } from "@/components/executive/OperatorHoursSavedCard";
import { RecentlyCompletedTable } from "@/components/executive/RecentlyCompletedTable";
import { cn } from "@/lib/cn";
import { isOverridden, latestDecisionByCase } from "@/lib/overrides";

const FLASH_DURATION_MS = 2800;

export function ExecutiveDashboard() {
  const applications = useDecisionStore((s) => s.applications);
  const decisions = useDecisionStore((s) => s.decisions);
  const [flashedKpi, setFlashedKpi] = useState<string | null>(null);

  function scrollToKpi(key: string) {
    document.getElementById(`kpi-${key}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    setFlashedKpi(key);
    window.setTimeout(() => setFlashedKpi((current) => (current === key ? null : current)), FLASH_DURATION_MS);
  }

  const automationPct = useMemo(() => {
    const automated = applications.filter((a) => !a.flagged && a.aiConfidence >= 0.92);
    return Math.round((automated.length / (applications.length || 1)) * 100);
  }, [applications]);

  const caseStatusData = useMemo(() => {
    const latestByCase = latestDecisionByCase(decisions);
    const overriddenCount = applications.filter((a) => isOverridden(a, latestByCase.get(a.id))).length;
    return [
      { status: "Pending", count: applications.filter((a) => a.status === "pending").length },
      { status: "Escalated", count: applications.filter((a) => a.status === "escalated").length },
      { status: "Approved", count: applications.filter((a) => a.status === "approved").length },
      { status: "Auto Approved", count: applications.filter((a) => a.status === "auto_approved").length },
      { status: "Rejected", count: applications.filter((a) => a.status === "rejected").length },
      { status: "Overridden", count: overriddenCount },
    ];
  }, [applications, decisions]);

  const pillarImpact = [
    { pillar: "AVM", automation: automationPct },
    { pillar: "Title AI", automation: Math.max(automationPct - 14, 8) },
    { pillar: "Forgery", automation: Math.max(automationPct - 6, 8) },
    { pillar: "Memory", automation: Math.min(automationPct + 6, 96) },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-ink">Business Executive Dashboard</h1>
          <p className="text-sm text-ink-muted">Business outcomes across the four AI pillars — refreshed hourly.</p>
        </div>
        <span className="rounded-full bg-navy-50 px-3 py-1 text-xs font-medium text-navy-700">Live · updated just now</span>
      </div>

      <div>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink-muted">
          POC Goals — Business Value Capture (from PRD, Week 10 targets)
        </h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
          {KPI_DEFINITIONS.map((kpi) => {
            const current = kpi.series[kpi.series.length - 1]?.value ?? kpi.baseline;
            return (
              <KpiTile
                key={kpi.key}
                label={kpi.label}
                value={`${current}${kpi.unit.startsWith("%") ? "%" : kpi.unit === "bps" ? " bps" : ` ${kpi.unit}`}`}
                sublabel={`Target ${kpi.direction === "up" ? "+" : ""}${kpi.target}${kpi.unit.startsWith("%") ? "%" : kpi.unit === "bps" ? " bps" : ` ${kpi.unit}`}`}
                trend={kpi.direction === "down" ? "down" : "up"}
                onClick={() => scrollToKpi(kpi.key)}
              />
            );
          })}
        </div>
      </div>

      <OperatorHoursSavedCard applications={applications} />

      <RecentlyCompletedTable applications={applications} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Case Volume by Status</CardTitle>
          </CardHeader>
          <CardContent>
            <CaseStatusChart data={caseStatusData} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Pillar-Based Automation Impact</CardTitle>
          </CardHeader>
          <CardContent>
            <PillarImpactChart data={pillarImpact} />
          </CardContent>
        </Card>
      </div>

      <div>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink-muted">Business KPIs — POC Target (W10)</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {KPI_DEFINITIONS.map((kpi) => (
            <Card
              key={kpi.key}
              id={`kpi-${kpi.key}`}
              className={cn("scroll-mt-4", flashedKpi === kpi.key && "animate-kpi-flash")}
            >
              <CardHeader>
                <CardTitle>{kpi.label}</CardTitle>
                <span className="font-mono-nums text-xs font-semibold text-success">
                  Target {kpi.direction === "up" ? "+" : ""}{kpi.target}{kpi.unit}
                </span>
              </CardHeader>
              <CardContent>
                <KpiTrendChart kpi={kpi} />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
