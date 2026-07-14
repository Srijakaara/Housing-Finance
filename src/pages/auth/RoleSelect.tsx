import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Building2, Eye, EyeOff } from "lucide-react";
import type { Persona } from "@/types/domain";
import { useAuthStore, PERSONA_LABELS } from "@/store/authStore";
import { PLATFORM_USERS } from "@/data/seed";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

const LANDING: Record<Persona, string> = {
  operational: "/app/operational",
  "domain-lead": "/app/domain-lead",
  executive: "/app/executive",
  auditor: "/app/auditor",
  admin: "/app/admin",
};

const QUICK_ACCESS: Persona[] = ["operational", "domain-lead", "executive", "auditor", "admin"];

export function RoleSelect() {
  const navigate = useNavigate();
  const login = useAuthStore((s) => s.login);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [selectedPersona, setSelectedPersona] = useState<Persona | null>(null);
  const [error, setError] = useState("");

  function handleQuickAccess(persona: Persona) {
    const user = PLATFORM_USERS.find((u) => u.persona === persona);
    setEmail(user?.email ?? "");
    setPassword("demo123");
    setSelectedPersona(persona);
    setError("");
  }

  function handleSignIn() {
    const persona = selectedPersona ?? PLATFORM_USERS.find((u) => u.email.toLowerCase() === email.trim().toLowerCase())?.persona;
    if (!persona) {
      setError("No matching account found. Pick a quick-access role below to sign in.");
      return;
    }
    login(persona);
    navigate(LANDING[persona]);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface-sunken px-6 py-12">
      <Card className="w-full max-w-md p-8">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-navy-600 text-white shadow-sm">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-base font-bold text-ink">Nexus PropertyIntel</p>
            <p className="text-xs text-ink-muted">AI-Powered Housing Finance &amp; Property Intelligence</p>
          </div>
        </div>

        <h1 className="mt-6 text-xl font-bold text-ink">Sign in to your account</h1>
        <p className="mt-1 text-sm text-ink-muted">Kaara.Code — Nexus Commercial Finance internal platform</p>

        <div className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink">Email address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setSelectedPersona(null);
                setError("");
              }}
              placeholder="you@nexuscommercial.in"
              className="h-11 w-full rounded-lg border border-border bg-surface-raised px-3 text-sm text-ink"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="h-11 w-full rounded-lg border border-border bg-surface-raised px-3 pr-10 text-sm text-ink"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {error && <p className="text-xs text-danger">{error}</p>}

          <Button size="lg" className="w-full" onClick={handleSignIn}>
            Sign in
          </Button>
        </div>

        <div className="my-6 border-t border-border" />

        <p className="text-center text-xs font-semibold uppercase tracking-wide text-ink-muted">
          Quick access — demo accounts
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {QUICK_ACCESS.map((persona) => (
            <button
              key={persona}
              onClick={() => handleQuickAccess(persona)}
              className={`rounded-lg border px-3 py-2.5 text-center text-sm font-medium transition-colors ${
                selectedPersona === persona
                  ? "border-navy-400 bg-navy-50 text-navy-700"
                  : "border-border bg-surface-sunken text-ink-secondary hover:border-navy-300"
              } ${persona === "admin" ? "col-span-2" : ""}`}
            >
              {PERSONA_LABELS[persona]}
            </button>
          ))}
        </div>
        <p className="mt-3 text-center text-xs text-ink-muted">
          Click a role to auto-fill credentials, then press Sign in.
        </p>
      </Card>
    </div>
  );
}
