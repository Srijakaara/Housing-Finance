import { useState } from "react";
import { CheckCircle2, AlertTriangle, Info } from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/Tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Switch } from "@/components/ui/Switch";
import { Button } from "@/components/ui/Button";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/Select";
import { useConfigStore } from "@/store/configStore";
import { PERSONA_LABELS } from "@/store/authStore";
import { MODEL_CARDS } from "@/data/seed";
import { toast } from "@/components/ui/Toast";
import type { Persona } from "@/types/domain";

const PERSONAS = Object.keys(PERSONA_LABELS) as Persona[];

const BIAS_PARITY_FLOOR = 0.95;

function formatLastLogin(iso: string) {
  if (iso === "—") return iso;
  return new Date(iso).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export function AdminConsole() {
  const { autonomyEnvelopes, updateEnvelope, platformUsers, toggleUserStatus, addUser } = useConfigStore();
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPersona, setNewPersona] = useState<Persona>("operational");
  const [approvedPillars, setApprovedPillars] = useState<string[]>([]);

  function handleAddUser() {
    if (!newName.trim() || !newEmail.trim()) return;
    addUser(newName.trim(), newEmail.trim(), newPersona);
    toast("User added", { description: `${newName.trim()} added as ${PERSONA_LABELS[newPersona]}.`, tone: "success" });
    setNewName("");
    setNewEmail("");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-ink">Admin Console</h1>
        <p className="text-sm text-ink-muted">Govern platform configuration — access, autonomy, integrations, and the model lifecycle.</p>
      </div>

      <Tabs defaultValue="users">
        <TabsList>
          <TabsTrigger value="users">Users &amp; Roles</TabsTrigger>
          <TabsTrigger value="thresholds">Autonomy Envelope</TabsTrigger>
          <TabsTrigger value="gates">Release Gates</TabsTrigger>
        </TabsList>

        <TabsContent value="users" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Add User &amp; Assign Role</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap items-center gap-2">
              <input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Full name"
                className="h-9 min-w-45 flex-1 rounded-lg border border-border bg-surface-raised px-3 text-sm text-ink"
              />
              <input
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="Email"
                className="h-9 min-w-55 flex-1 rounded-lg border border-border bg-surface-raised px-3 text-sm text-ink"
              />
              <Select value={newPersona} onValueChange={(v) => setNewPersona(v as Persona)}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PERSONAS.map((p) => (
                    <SelectItem key={p} value={p}>{PERSONA_LABELS[p]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button onClick={handleAddUser}>Add user</Button>
            </CardContent>
          </Card>

          <Card className="overflow-hidden">
            <CardHeader>
              <CardTitle>Platform Users</CardTitle>
            </CardHeader>

            {/* Stacked cards below `sm` */}
            <div className="divide-y divide-border sm:hidden">
              {platformUsers.map((u) => (
                <div key={u.id} className="space-y-2.5 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-ink">{u.name}</p>
                      <p className="truncate text-xs text-ink-muted">{u.email}</p>
                    </div>
                    <Chip tone={u.status === "active" ? "success" : "danger"}>{u.status}</Chip>
                  </div>
                  <div className="flex items-center justify-between text-xs text-ink-secondary">
                    <span>{PERSONA_LABELS[u.persona]}</span>
                    <span className="text-ink-muted">{formatLastLogin(u.lastLogin)}</span>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full"
                    onClick={() => {
                      toggleUserStatus(u.id);
                      toast(u.status === "active" ? "User suspended" : "User reactivated", {
                        description: u.name,
                        tone: u.status === "active" ? "danger" : "success",
                      });
                    }}
                  >
                    {u.status === "active" ? "Suspend" : "Reactivate"}
                  </Button>
                </div>
              ))}
            </div>

            {/* Table at `sm` and up */}
            <div className="hidden overflow-x-auto sm:block">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs uppercase tracking-wide text-ink-muted">
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Role</th>
                  <th className="px-4 py-3 font-medium">Last login</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {platformUsers.map((u) => (
                  <tr key={u.id} className="border-b border-border last:border-0">
                    <td className="px-4 py-3">
                      <p className="font-medium text-ink">{u.name}</p>
                      <p className="text-xs text-ink-muted">{u.email}</p>
                    </td>
                    <td className="px-4 py-3 text-ink-secondary">{PERSONA_LABELS[u.persona]}</td>
                    <td className="px-4 py-3 text-xs text-ink-muted">{formatLastLogin(u.lastLogin)}</td>
                    <td className="px-4 py-3">
                      <Chip tone={u.status === "active" ? "success" : "danger"}>{u.status}</Chip>
                    </td>
                    <td className="px-4 py-3">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          toggleUserStatus(u.id);
                          toast(u.status === "active" ? "User suspended" : "User reactivated", {
                            description: u.name,
                            tone: u.status === "active" ? "danger" : "success",
                          });
                        }}
                      >
                        {u.status === "active" ? "Suspend" : "Reactivate"}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="thresholds">
          <Card>
            <CardHeader>
              <CardTitle>Autonomy Envelope Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {autonomyEnvelopes.map((e) => (
                <div
                  key={`${e.segment}-${e.valueBand}`}
                  className="flex items-center justify-between rounded-lg border border-border p-4"
                >
                  <div>
                    <p className="text-sm font-medium capitalize text-ink">{e.segment.replace("_", " ")} · {e.valueBand}</p>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      Confidence threshold {(e.minConfidenceForAuto * 100).toFixed(0)}% · Max LTV for auto {e.maxLtvForAuto}%
                    </p>
                  </div>
                  <label className="flex items-center gap-2 text-sm text-ink">
                    <Switch
                      checked={!e.alwaysHitl}
                      onCheckedChange={() => {
                        updateEnvelope(e.segment, e.valueBand, { alwaysHitl: !e.alwaysHitl });
                        toast("Autonomy envelope updated", { description: `${e.segment} / ${e.valueBand} config change audited.`, tone: "success" });
                      }}
                    />
                    Autonomy enabled
                  </label>
                </div>
              ))}
              <p className="pt-1 text-xs text-ink-muted">
                All configuration changes are recorded to the immutable audit stream and visible to the Audit Console.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="gates">
          <Card className="overflow-hidden">
            <CardHeader>
              <CardTitle className="flex items-center gap-1.5">
                Model Release Gates
                <Info
                  className="h-3.5 w-3.5 text-ink-muted"
                  aria-label="Every production promotion requires a model card, a bias report, and a rollback plan, signed off by two of the three governance tiers."
                >
                  <title>Every production promotion requires a model card, a bias report, and a rollback plan, signed off by two of the three governance tiers.</title>
                </Info>
              </CardTitle>
            </CardHeader>

            {/* Stacked cards below `sm` */}
            <div className="divide-y divide-border sm:hidden">
              {MODEL_CARDS.map((m) => {
                const biasOk = m.biasReport.every((b) => b.parity >= BIAS_PARITY_FLOOR);
                const approved = m.productionGate.pass || approvedPillars.includes(m.pillar);
                return (
                  <div key={m.pillar} className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-medium text-ink">{m.name}</p>
                        <p className="font-mono-nums text-xs text-ink-muted">{m.version}</p>
                      </div>
                      <Chip tone={approved ? "success" : "warning"}>{approved ? "Approved" : "Pending Review"}</Chip>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center text-[11px] text-ink-muted">
                      <div className="space-y-1">
                        <CheckCircle2 className="mx-auto h-4 w-4 text-success" />
                        <p>Model card</p>
                      </div>
                      <div className="space-y-1">
                        {biasOk ? <CheckCircle2 className="mx-auto h-4 w-4 text-success" /> : <AlertTriangle className="mx-auto h-4 w-4 text-warning" />}
                        <p>Bias report</p>
                      </div>
                      <div className="space-y-1">
                        <CheckCircle2 className="mx-auto h-4 w-4 text-success" />
                        <p>Rollback plan</p>
                      </div>
                    </div>
                    {!approved && (
                      <Button
                        size="sm"
                        variant="success"
                        className="w-full"
                        onClick={() => {
                          setApprovedPillars((prev) => [...prev, m.pillar]);
                          toast("Model release approved", { description: `${m.name} · ${m.version} cleared for production-band decisioning.`, tone: "success" });
                        }}
                      >
                        Approve
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Table at `sm` and up */}
            <div className="hidden overflow-x-auto sm:block">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-xs uppercase tracking-wide text-ink-muted">
                    <th className="px-4 py-3 font-medium">Model</th>
                    <th className="px-4 py-3 font-medium">Version</th>
                    <th className="px-4 py-3 font-medium">Model card</th>
                    <th className="px-4 py-3 font-medium">Bias report</th>
                    <th className="px-4 py-3 font-medium">Rollback plan</th>
                    <th className="px-4 py-3 font-medium">Gate status</th>
                    <th className="px-4 py-3 font-medium"></th>
                  </tr>
                </thead>
                <tbody>
                  {MODEL_CARDS.map((m) => {
                    const biasOk = m.biasReport.every((b) => b.parity >= BIAS_PARITY_FLOOR);
                    const approved = m.productionGate.pass || approvedPillars.includes(m.pillar);
                    return (
                      <tr key={m.pillar} className="border-b border-border last:border-0">
                        <td className="px-4 py-3 font-medium text-ink">{m.name}</td>
                        <td className="px-4 py-3 font-mono-nums text-xs text-ink-secondary">{m.version}</td>
                        <td className="px-4 py-3"><CheckCircle2 className="h-4 w-4 text-success" /></td>
                        <td className="px-4 py-3">
                          {biasOk ? <CheckCircle2 className="h-4 w-4 text-success" /> : <AlertTriangle className="h-4 w-4 text-warning" />}
                        </td>
                        <td className="px-4 py-3"><CheckCircle2 className="h-4 w-4 text-success" /></td>
                        <td className="px-4 py-3">
                          <Chip tone={approved ? "success" : "warning"}>{approved ? "Approved" : "Pending Review"}</Chip>
                        </td>
                        <td className="px-4 py-3">
                          {!approved && (
                            <Button
                              size="sm"
                              variant="success"
                              onClick={() => {
                                setApprovedPillars((prev) => [...prev, m.pillar]);
                                toast("Model release approved", { description: `${m.name} · ${m.version} cleared for production-band decisioning.`, tone: "success" });
                              }}
                            >
                              Approve
                            </Button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
