import { Bot, Cpu, User } from "lucide-react";
import type { TimelineEvent } from "@/types/domain";
import { cn } from "@/lib/cn";

const KIND_STYLE: Record<TimelineEvent["kind"], { icon: typeof Bot; bg: string; color: string }> = {
  system: { icon: Cpu, bg: "bg-navy-100", color: "text-navy-800" },
  ai: { icon: Bot, bg: "bg-navy-100", color: "text-navy-700" },
  human: { icon: User, bg: "bg-success-100", color: "text-success" },
};

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function CaseTimeline({ events, compact = false }: { events: TimelineEvent[]; compact?: boolean }) {
  return (
    <ol className="space-y-0">
      {events.map((e, i) => {
        const style = KIND_STYLE[e.kind];
        const Icon = style.icon;
        return (
          <li key={e.id} className={cn("relative flex gap-2.5 text-left last:pb-0", compact ? "pb-3" : "gap-3 pb-5")}>
            {i < events.length - 1 && (
              <span
                className={cn(
                  "absolute w-px bg-border",
                  compact ? "top-6 left-2.75 h-[calc(100%-12px)]" : "top-8 left-3.75 h-[calc(100%-20px)]"
                )}
              />
            )}
            <span
              className={cn(
                "flex shrink-0 items-center justify-center rounded-full",
                compact ? "h-6 w-6" : "h-8 w-8",
                style.bg
              )}
            >
              <Icon className={cn(compact ? "h-3 w-3" : "h-4 w-4", style.color)} />
            </span>
            <div className={compact ? "pt-0.5" : "pt-1"}>
              <div className={cn("font-medium text-ink", compact ? "text-xs" : "text-sm")}>{e.label}</div>
              {!compact && <div className="text-xs text-ink-secondary">{e.detail}</div>}
              <div className={cn("text-ink-muted", compact ? "mt-0.5 text-[10px]" : "mt-0.5 text-[11px]")}>
                {e.actor} · {formatDateTime(e.timestamp)}
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
