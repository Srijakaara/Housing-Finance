import { useMemo, useState } from "react";
import { ShieldCheck, FileClock, Fingerprint, Search } from "lucide-react";
import { useDecisionStore } from "@/store/decisionStore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { ConfidenceBadge } from "@/components/ui/ConfidenceBadge";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Chip } from "@/components/ui/Chip";
import { CaseEvidence } from "@/components/workbench/CaseEvidence";
import { CaseTimeline } from "@/components/workbench/CaseTimeline";
import { buildCaseTimeline } from "@/lib/timeline";

export function ReplaySearch() {
  const applications = useDecisionStore((s) => s.applications);
  const decisions = useDecisionStore((s) => s.decisions);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const rows = useMemo(() => {
    return applications
      .filter((a) => a.status !== "pending")
      .filter((a) => {
        if (!query) return true;
        const haystack = `${a.id} ${a.borrower.name}`.toLowerCase();
        return haystack.includes(query.toLowerCase());
      })
      .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
  }, [applications, query]);

  const selected = selectedId ? applications.find((a) => a.id === selectedId) : undefined;
  const relatedDecisions = selected
    ? decisions.filter((d) => d.applicationId === selected.id).sort((a, b) => a.timestamp.localeCompare(b.timestamp))
    : [];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-ink">Replay</h1>
        <p className="text-sm text-ink-muted">
          Reconstruct exactly what happened on any application — inputs, AI rationale, model version, and every human override.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[320px_1fr]">
        <div className="space-y-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by ID or applicant"
              className="h-10 w-full rounded-lg border border-border bg-surface-raised pl-9 pr-3 text-sm text-ink"
            />
          </div>
          <div className="max-h-168 space-y-2 overflow-y-auto pr-1">
            {rows.map((a) => (
              <button
                key={a.id}
                onClick={() => setSelectedId(a.id)}
                className={`w-full rounded-lg border p-3 text-left transition-colors ${
                  selectedId === a.id ? "border-navy-400 bg-navy-50" : "border-border bg-surface-sunken hover:border-navy-300"
                }`}
              >
                <p className="text-sm font-semibold text-ink">{a.id}</p>
                <p className="text-xs text-ink-muted">{a.borrower.name} · {a.property.microMarket}</p>
              </button>
            ))}
            {rows.length === 0 && <p className="p-4 text-center text-sm text-ink-muted">No cases match this search.</p>}
          </div>
        </div>

        {selected ? (
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">{selected.id} — {selected.borrower.name}</CardTitle>
                <StatusBadge status={selected.status} />
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-4 text-left text-sm sm:grid-cols-4">
                <div>
                  <p className="text-xs text-ink-muted">Loan amount</p>
                  <p className="font-mono-nums font-medium text-ink">₹{selected.loanAmount.toLocaleString("en-IN")}</p>
                </div>
                <div>
                  <p className="text-xs text-ink-muted">Requested LTV</p>
                  <p className="font-mono-nums font-medium text-ink">{selected.requestedLtv}%</p>
                </div>
                <div>
                  <p className="text-xs text-ink-muted">Submitted</p>
                  <p className="font-medium text-ink">{new Date(selected.submittedAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</p>
                </div>
                <div>
                  <p className="text-xs text-ink-muted">Micro-market</p>
                  <p className="font-medium text-ink">{selected.property.microMarket}</p>
                </div>
              </CardContent>
            </Card>

            <div>
              <h3 className="mb-2 text-sm font-semibold text-ink">Evidence at time of decision</h3>
              <CaseEvidence app={selected} />
            </div>

            <div>
              <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-ink">
                <Fingerprint className="h-4 w-4" /> Decision Records
              </h3>
              <div className="space-y-3">
                {relatedDecisions.length === 0 && (
                  <Card><CardContent className="p-4 text-sm text-ink-muted">No decisions recorded yet for this case.</CardContent></Card>
                )}
                {relatedDecisions.map((d) => (
                  <Card key={d.id}>
                    <CardHeader>
                      <div>
                        <CardTitle className="text-sm capitalize">{d.action.replace("_", " ")} — {d.actorName}</CardTitle>
                        <p className="mt-0.5 text-[11px] text-ink-muted">{d.id} · {new Date(d.timestamp).toLocaleString("en-IN")}</p>
                      </div>
                      <ConfidenceBadge confidence={d.confidence} />
                    </CardHeader>
                    <CardContent className="space-y-3 text-xs">
                      <div className="flex justify-between">
                        <span className="text-ink-muted">AI recommendation</span>
                        <Chip tone={d.aiRecommendation === "approve" ? "success" : d.aiRecommendation === "reject" ? "danger" : "warning"}>
                          {d.aiRecommendation}
                        </Chip>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-ink-muted">Model version</span>
                        <span className="font-mono-nums text-ink">{d.modelVersion}</span>
                      </div>
                      <div>
                        <p className="mb-1 text-ink-muted">Rationale</p>
                        <ul className="space-y-1">
                          {d.rationale.map((r) => (
                            <li key={r} className="rounded-md bg-surface-sunken px-2 py-1 text-ink-secondary">{r}</li>
                          ))}
                        </ul>
                      </div>
                      {d.overrideReasonCode && (
                        <div className="rounded-md bg-warning-100 px-2 py-1.5 text-warning">
                          Override reason: {d.overrideReasonCode.replace(/_/g, " ")}
                          {d.overrideNote ? ` — ${d.overrideNote}` : ""}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><FileClock className="h-4 w-4" /> Full Timeline</CardTitle>
              </CardHeader>
              <CardContent>
                <CaseTimeline events={buildCaseTimeline(selected, relatedDecisions)} />
              </CardContent>
            </Card>
          </div>
        ) : (
          <Card className="flex items-center justify-center">
            <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
              <ShieldCheck className="h-8 w-8 text-navy-600" />
              <p className="text-sm text-ink-muted">Select a case from the list to replay its full history.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
