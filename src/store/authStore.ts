import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Persona } from "@/types/domain";

export const PERSONA_LABELS: Record<Persona, string> = {
  operational: "Operational User",
  "domain-lead": "Domain Lead",
  executive: "Business Executive",
  auditor: "Auditor",
  admin: "Administrator",
};

export const PERSONA_NAMES: Record<Persona, string> = {
  operational: "Kavya Subramaniam",
  "domain-lead": "Ramesh Iyer",
  executive: "Chief Risk Officer",
  auditor: "Deepa Nair (Compliance)",
  admin: "Platform Admin",
};

interface AuthState {
  persona: Persona | null;
  login: (persona: Persona) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      persona: null,
      login: (persona) => set({ persona }),
      logout: () => set({ persona: null }),
    }),
    { name: "nexus-auth" }
  )
);
