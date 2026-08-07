import { create } from "zustand";
import { persist } from "zustand/middleware";
import { AUTONOMY_ENVELOPES, FEATURE_FLAGS, PLATFORM_USERS } from "@/data/seed";
import type { AutonomyEnvelope, FeatureFlag, PlatformUser, Persona } from "@/types/domain";

interface ConfigState {
  autonomyEnvelopes: AutonomyEnvelope[];
  featureFlags: FeatureFlag[];
  platformUsers: PlatformUser[];
  updateEnvelope: (segment: AutonomyEnvelope["segment"], valueBand: string, patch: Partial<AutonomyEnvelope>) => void;
  toggleFlag: (key: string) => void;
  toggleUserStatus: (id: string) => void;
  setUserPersona: (id: string, persona: Persona) => void;
  addUser: (name: string, email: string, persona: Persona) => void;
}

export const useConfigStore = create<ConfigState>()(
  persist(
    (set) => ({
      autonomyEnvelopes: AUTONOMY_ENVELOPES,
      featureFlags: FEATURE_FLAGS,
      platformUsers: PLATFORM_USERS,
      updateEnvelope: (segment, valueBand, patch) =>
        set((s) => ({
          autonomyEnvelopes: s.autonomyEnvelopes.map((e) =>
            e.segment === segment && e.valueBand === valueBand ? { ...e, ...patch } : e
          ),
        })),
      toggleFlag: (key) =>
        set((s) => ({
          featureFlags: s.featureFlags.map((f) => (f.key === key ? { ...f, enabled: !f.enabled } : f)),
        })),
      toggleUserStatus: (id) =>
        set((s) => ({
          platformUsers: s.platformUsers.map((u) =>
            u.id === id ? { ...u, status: u.status === "active" ? "suspended" : "active" } : u
          ),
        })),
      setUserPersona: (id, persona) =>
        set((s) => ({
          platformUsers: s.platformUsers.map((u) => (u.id === id ? { ...u, persona } : u)),
        })),
      addUser: (name, email, persona) =>
        set((s) => ({
          platformUsers: [
            ...s.platformUsers,
            { id: `USR-${1000 + s.platformUsers.length + 1}`, name, email, persona, lastLogin: "—", status: "active" },
          ],
        })),
    }),
    { name: "nexus-config" }
  )
);
