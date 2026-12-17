import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utilities/cn";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default:
          "border-[#E2E8F0] dark:border-[#1E324D] bg-slate-100/80 dark:bg-[#15253C] text-[#0F172A] dark:text-slate-200",
        primary:
          "border-blue-200 dark:border-blue-800/70 bg-blue-50 dark:bg-blue-950/60 text-[#1D4ED8] dark:text-blue-300",
        teal:
          "border-teal-200 dark:border-teal-800/70 bg-teal-50 dark:bg-teal-950/60 text-[#0D9488] dark:text-teal-300",
        emerald:
          "border-emerald-200 dark:border-emerald-800/70 bg-emerald-50 dark:bg-emerald-950/60 text-[#059669] dark:text-emerald-300",
        saffron:
          "border-amber-200 dark:border-amber-800/70 bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300",
        demo:
          "border-amber-300/80 dark:border-amber-700/70 bg-amber-50/90 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
