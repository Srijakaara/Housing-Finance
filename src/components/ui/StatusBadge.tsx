import { Chip } from "./Chip";
import type { CaseStatus } from "@/types/domain";

const STATUS_MAP: Record<CaseStatus, { label: string; tone: "neutral" | "brand" | "success" | "warning" | "danger" }> = {
  pending: { label: "Pending", tone: "neutral" },
  escalated: { label: "Escalated", tone: "warning" },
  approved: { label: "Approved", tone: "success" },
  auto_approved: { label: "Auto-Approved", tone: "brand" },
  rejected: { label: "Rejected", tone: "danger" },
  returned: { label: "Returned", tone: "neutral" },
};

export function StatusBadge({ status }: { status: CaseStatus }) {
  const cfg = STATUS_MAP[status] ?? { label: status, tone: "neutral" as const };
  return <Chip tone={cfg.tone}>{cfg.label}</Chip>;
}
