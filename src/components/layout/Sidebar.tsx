import { NavLink } from "react-router-dom";
import {
  Building2,
  Home,
  LayoutDashboard,
  ListChecks,
  ShieldCheck,
  Search,
  FileClock,
  Settings,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import type { Persona } from "@/types/domain";
import { cn } from "@/lib/cn";

interface NavItem {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  end?: boolean;
}

const HOME_ITEM: NavItem = { to: "/", label: "Home", icon: Home, end: true };

const NAV: Record<Persona, NavItem[]> = {
  operational: [
    HOME_ITEM,
    { to: "/app/operational", label: "Dashboard", icon: LayoutDashboard, end: true },
    { to: "/app/operational/queue", label: "Queue", icon: ListChecks },
  ],
  "domain-lead": [
    HOME_ITEM,
    { to: "/app/domain-lead", label: "Dashboard", icon: LayoutDashboard, end: true },
    { to: "/app/domain-lead/escalated", label: "Escalated Queue", icon: ShieldCheck },
  ],
  executive: [HOME_ITEM, { to: "/app/executive", label: "Business Executive", icon: LayoutDashboard, end: true }],
  auditor: [
    HOME_ITEM,
    { to: "/app/auditor", label: "Audit Console", icon: Search, end: true },
    { to: "/app/auditor/replay", label: "Replay", icon: FileClock },
  ],
  admin: [HOME_ITEM, { to: "/app/admin", label: "Admin Console", icon: Settings, end: true }],
};

interface SidebarProps {
  persona: Persona;
  collapsed?: boolean;
  onToggle?: () => void;
  onNavigate?: () => void;
}

export function Sidebar({ persona, collapsed = false, onToggle, onNavigate }: SidebarProps) {
  const items = NAV[persona];

  return (
    <div
      className={cn(
        "flex h-full shrink-0 flex-col border-r border-border bg-surface-raised transition-[width] duration-200 ease-out",
        collapsed ? "w-17" : "w-60"
      )}
    >
      <div className={cn("flex h-14 items-center gap-2.5 border-b border-border px-4", collapsed && "justify-center px-0")}>
        <div className="grid h-8 w-8 shrink-0 place-items-center rounded bg-navy-600 text-white shadow-sm">
          <Building2 size={17} />
        </div>
        {!collapsed && (
          <div className="leading-tight">
            <div className="text-[15px] font-semibold tracking-tight text-ink">Nexus PropertyIntel</div>
          </div>
        )}
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {!collapsed && <p className="mb-2 px-3 text-[11px] font-medium uppercase tracking-wider text-ink-muted">Workspace</p>}
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            title={item.label}
            className={({ isActive }) =>
              cn(
                "group flex items-center gap-3 rounded px-3 py-2 text-sm font-medium transition-colors",
                collapsed && "justify-center px-0",
                isActive ? "bg-navy-50 text-navy-600" : "text-ink-secondary hover:bg-surface-sunken hover:text-ink"
              )
            }
          >
            {({ isActive }) => (
              <>
                <item.icon
                  className={cn("h-4.5 w-4.5 shrink-0", isActive ? "text-navy-500" : "text-ink-muted group-hover:text-ink-secondary")}
                  size={18}
                />
                {!collapsed && <span className="flex-1">{item.label}</span>}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {onToggle && (
        <div className="border-t border-border p-3">
          <button
            onClick={onToggle}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={cn(
              "flex w-full items-center gap-2.5 rounded px-3 py-2 text-sm font-medium text-ink-muted hover:bg-surface-sunken",
              collapsed && "justify-center px-0"
            )}
          >
            {collapsed ? <ChevronsRight size={18} /> : <ChevronsLeft size={18} />}
            {!collapsed && <span>Collapse</span>}
          </button>
        </div>
      )}
    </div>
  );
}
