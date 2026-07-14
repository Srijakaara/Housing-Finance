import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useAuthStore } from "@/store/authStore";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";

const COLLAPSE_KEY = "nexus-sidebar-collapsed";

export function AppShell() {
  const persona = useAuthStore((s) => s.persona);
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(COLLAPSE_KEY) === "1");
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => setMobileOpen(false), [location.pathname]);

  if (!persona) return null;

  function toggleCollapsed() {
    setCollapsed((c) => {
      localStorage.setItem(COLLAPSE_KEY, c ? "0" : "1");
      return !c;
    });
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-surface-sunken">
      <div className="flex min-h-0 flex-1">
        <div className="hidden lg:block">
          <Sidebar persona={persona} collapsed={collapsed} onToggle={toggleCollapsed} />
        </div>

        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div className="fixed inset-0 bg-navy-950/40" onClick={() => setMobileOpen(false)} />
            <div className="relative z-10">
              <Sidebar persona={persona} onNavigate={() => setMobileOpen(false)} />
            </div>
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <Topbar onMenuClick={() => setMobileOpen(true)} />
          <main className="flex-1 overflow-y-auto overflow-x-hidden p-6">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
