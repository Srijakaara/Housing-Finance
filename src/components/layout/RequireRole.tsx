import { Navigate } from "react-router-dom";
import type { Persona } from "@/types/domain";
import { useAuthStore } from "@/store/authStore";

export function RequireRole({ role, children }: { role: Persona; children: React.ReactNode }) {
  const persona = useAuthStore((s) => s.persona);
  if (persona !== role) return <Navigate to="/roles" replace />;
  return <>{children}</>;
}
