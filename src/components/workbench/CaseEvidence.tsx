import type { LoanApplication } from "@/types/domain";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";

function fmtInr(n: number) {
  return `₹${n.toLocaleString("en-IN")}`;
}

export function CaseEvidence({ app }: { app: LoanApplication }) {
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Automated Valuation Model</CardTitle>
          <Chip tone={Math.abs(app.avm.variancePct) > 8 ? "warning" : "success"} className="font-mono-nums">
            {app.avm.variancePct > 0 ? "+" : ""}
            {app.avm.variancePct}% variance
          </Chip>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-ink-muted">AI model value</p>
              <p className="font-mono-nums text-lg font-semibold text-ink">{fmtInr(app.avm.modelValue)}</p>
            </div>
            <div>
              <p className="text-xs text-ink-muted">Manual valuer figure</p>
              <p className="font-mono-nums text-lg font-semibold text-ink-secondary">{fmtInr(app.avm.valuerFigure)}</p>
            </div>
          </div>
          <div>
            <p className="mb-1 text-xs font-medium text-ink-muted">Transaction comps</p>
            <ul className="space-y-1">
              {app.avm.comps.map((c) => (
                <li key={c.address} className="flex justify-between text-xs text-ink-secondary">
                  <span>{c.address} ({c.distanceKm}km)</span>
                  <span className="font-mono-nums">{fmtInr(c.saleValue)}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {app.avm.satelliteFactors.map((f) => (
              <Chip key={f} tone="neutral">{f}</Chip>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Title Chain View</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <ol className="space-y-2 border-l-2 border-border pl-4">
            {app.title.chain.map((c, i) => (
              <li key={i} className="text-xs text-ink-secondary">
                <span className="font-medium text-ink">{c.owner}</span> · {c.fromYear}–{c.toYear} · {c.instrument}
              </li>
            ))}
          </ol>
          <div>
            <p className="mb-1 text-xs font-medium text-ink-muted">Encumbrances</p>
            <ul className="space-y-1 text-xs text-ink-secondary">
              {app.title.encumbrances.map((e) => <li key={e}>{e}</li>)}
            </ul>
          </div>
          {app.title.redFlags.length > 0 && (
            <div>
              <p className="mb-1 text-xs font-medium text-danger">Red flags</p>
              <ul className="space-y-1">
                {app.title.redFlags.map((f) => (
                  <li key={f} className="rounded-md bg-danger-100 px-2 py-1 text-xs text-danger">{f}</li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Forgery Signals</CardTitle>
        </CardHeader>
        <CardContent>
          {app.forgery.signals.length === 0 ? (
            <p className="text-xs text-ink-muted">No forgery signals triggered.</p>
          ) : (
            <ul className="space-y-2">
              {app.forgery.signals.map((s) => (
                <li key={s.signal} className="rounded-md border border-border p-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-ink">{s.signal}</span>
                    <Chip tone={s.severity === "high" ? "danger" : s.severity === "medium" ? "warning" : "neutral"}>
                      {s.severity}
                    </Chip>
                  </div>
                  <p className="mt-1 text-xs text-ink-muted">{s.detail}</p>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Property Memory — {app.memory.microMarket}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-ink-muted">Prior valuations</p>
              <p className="font-mono-nums text-sm font-semibold text-ink">{app.memory.priorValuations}</p>
            </div>
            <div>
              <p className="text-xs text-ink-muted">Avg. variance</p>
              <p className="font-mono-nums text-sm font-semibold text-ink">{app.memory.avgVariancePct}%</p>
            </div>
          </div>
          <ul className="space-y-1 text-xs text-ink-secondary">
            {app.memory.notableCases.map((c) => (
              <li key={c.summary}>
                <span className="font-medium text-ink">{c.summary}</span> — {c.outcome}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
