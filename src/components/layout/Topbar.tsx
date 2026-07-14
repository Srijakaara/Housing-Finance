import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, LogOut, Menu, Moon, RotateCcw, Search, Sun, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { useAuthStore, PERSONA_LABELS, PERSONA_NAMES } from "@/store/authStore";
import { useConfigStore } from "@/store/configStore";
import { useDecisionStore } from "@/store/decisionStore";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { toast } from "@/components/ui/Toast";
import type { Persona } from "@/types/domain";

const MAX_RESULTS = 8;

const WORKBENCH_ROUTE: Partial<Record<Persona, (id: string) => string>> = {
  operational: (id) => `/app/operational/workbench/${id}`,
  "domain-lead": (id) => `/app/domain-lead/review/${id}`,
};

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function Topbar({ onMenuClick }: { onMenuClick?: () => void }) {
  const navigate = useNavigate();
  const { persona, logout } = useAuthStore();
  const { theme, toggleTheme } = useConfigStore();
  const applications = useDecisionStore((s) => s.applications);
  const resetDemoData = useDecisionStore((s) => s.resetDemoData);

  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return applications
      .filter((a) => a.id.toLowerCase().includes(q) || a.borrower.name.toLowerCase().includes(q))
      .slice(0, MAX_RESULTS);
  }, [applications, query]);

  useEffect(() => setActiveIndex(0), [query]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
      }
      if (e.key === "Escape") {
        setIsOpen(false);
        inputRef.current?.blur();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) setIsOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  if (!persona) return null;

  function goToApplication(id: string) {
    const route = persona ? WORKBENCH_ROUTE[persona] : undefined;
    navigate(route ? route(id) : "/app/auditor");
    setQuery("");
    setIsOpen(false);
    inputRef.current?.blur();
  }

  function onSearchKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!isOpen || results.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      goToApplication(results[activeIndex].id);
    }
  }

  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border bg-surface-raised/80 px-5 backdrop-blur-md">
      {onMenuClick && (
        <button onClick={onMenuClick} className="grid h-9 w-9 shrink-0 place-items-center rounded text-ink-muted hover:bg-surface-sunken lg:hidden">
          <Menu className="h-5 w-5" />
          <span className="sr-only">Toggle navigation menu</span>
        </button>
      )}

      <div ref={containerRef} className="relative min-w-0 flex-1 sm:max-w-sm">
        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted" />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => query && setIsOpen(true)}
          onKeyDown={onSearchKeyDown}
          placeholder="Search applications…"
          className="h-9 w-full rounded border border-border bg-surface-sunken/70 pl-9 pr-8 text-sm text-ink placeholder:text-ink-muted outline-none transition-colors focus:border-navy-200 focus:bg-surface-raised focus:ring-4 focus:ring-navy-50 sm:pr-16"
        />
        {query ? (
          <button
            onClick={() => {
              setQuery("");
              setIsOpen(false);
              inputRef.current?.focus();
            }}
            title="Clear search"
            className="absolute top-1/2 right-3 -translate-y-1/2 text-ink-muted hover:text-ink-secondary"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        ) : (
          <kbd className="absolute top-1/2 right-2.5 hidden -translate-y-1/2 rounded-[3px] border border-border bg-surface-raised px-1.5 py-0.5 text-[11px] font-medium text-ink-muted sm:block">
            ⌘K
          </kbd>
        )}

        {isOpen && query && (
          <div className="absolute top-[calc(100%+6px)] left-0 z-50 max-w-[90vw] min-w-full overflow-hidden rounded-sm border border-border bg-surface-raised shadow-lg">
            {results.length === 0 ? (
              <p className="px-4 py-6 text-center text-xs text-ink-muted">No applications match "{query}"</p>
            ) : (
              <ul>
                {results.map((a, i) => (
                  <li key={a.id}>
                    <button
                      onClick={() => goToApplication(a.id)}
                      onMouseEnter={() => setActiveIndex(i)}
                      className={cn(
                        "flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors",
                        i === activeIndex ? "bg-navy-50" : "hover:bg-surface-sunken"
                      )}
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-medium text-ink">{a.id}</p>
                        <div className="mt-0.5 flex items-center gap-2">
                          <span className="truncate text-[11px] text-ink-muted">{a.borrower.name}</span>
                        </div>
                      </div>
                      <StatusBadge status={a.status} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-1.5">
        <button
          onClick={() => {
            resetDemoData();
            toast("Demo data reset", { description: "All applications and decisions re-seeded.", tone: "success" });
          }}
          title="Reset demo data"
          className="hidden h-9 w-9 place-items-center rounded text-ink-muted hover:bg-surface-sunken sm:grid"
        >
          <RotateCcw className="h-4 w-4" />
        </button>

        <button onClick={toggleTheme} title="Toggle theme" className="grid h-9 w-9 place-items-center rounded text-ink-muted hover:bg-surface-sunken">
          {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
        </button>

        <button title="Notifications" className="relative grid h-9 w-9 place-items-center rounded text-ink-muted hover:bg-surface-sunken">
          <Bell className="h-4 w-4" />
          <span className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-danger ring-2 ring-surface-raised" />
        </button>

        <div className="mx-1 h-6 w-px bg-border" />

        <div className="flex items-center gap-2.5 pl-0.5">
          <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-linear-to-br from-navy-600 to-navy-400 text-[12px] font-semibold text-white">
            {initials(PERSONA_NAMES[persona])}
          </div>
          <div className="hidden leading-tight sm:block">
            <div className="text-[13px] font-semibold text-ink">{PERSONA_NAMES[persona]}</div>
            <div className="-mt-0.5 text-[11px] text-ink-muted">{PERSONA_LABELS[persona]}</div>
          </div>
          <button
            onClick={() => {
              logout();
              navigate("/roles");
            }}
            title="Switch role"
            className="grid h-9 w-9 place-items-center rounded text-ink-muted transition-colors hover:bg-surface-sunken hover:text-danger"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
