import { Card, CardContent } from "./Card";
import { cn } from "@/lib/cn";

export function KpiTile({
  label,
  value,
  sublabel,
  trend,
  className,
  onClick,
}: {
  label: string;
  value: string;
  sublabel?: string;
  trend?: "up" | "down" | "flat";
  className?: string;
  onClick?: () => void;
}) {
  const Comp = onClick ? "button" : "div";
  return (
    <Card
      className={cn(
        "p-4",
        onClick && "cursor-pointer text-left transition-colors hover:border-navy-300 hover:shadow-md",
        className
      )}
    >
      <Comp onClick={onClick} className="block w-full">
        <CardContent className="p-0">
          <p className="text-xs font-medium text-ink-muted">{label}</p>
          <p className="mt-1.5 font-mono-nums text-2xl font-semibold text-ink">{value}</p>
          {sublabel && (
            <p
              className={cn(
                "mt-1 text-xs font-medium",
                trend === "up" && "text-success",
                trend === "down" && "text-danger",
                (!trend || trend === "flat") && "text-ink-muted"
              )}
            >
              {sublabel}
            </p>
          )}
        </CardContent>
      </Comp>
    </Card>
  );
}
