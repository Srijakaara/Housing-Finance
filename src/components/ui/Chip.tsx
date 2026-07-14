import type { HTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

const chipVariants = cva(
  "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium",
  {
    variants: {
      tone: {
        neutral: "bg-surface-sunken text-ink-secondary border border-border",
        brand: "bg-navy-50 text-navy-700 border border-navy-200",
        success: "bg-success-100 text-success",
        warning: "bg-warning-100 text-warning",
        danger: "bg-danger-100 text-danger",
      },
    },
    defaultVariants: { tone: "neutral" },
  }
);

export interface ChipProps extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof chipVariants> {}

export function Chip({ className, tone, ...props }: ChipProps) {
  return <span className={cn(chipVariants({ tone }), className)} {...props} />;
}
