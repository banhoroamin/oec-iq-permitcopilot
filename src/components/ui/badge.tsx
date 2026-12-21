import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[11px] font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "border-sky-500/30 bg-sky-500/10 text-sky-300",
        secondary: "border-slate-700 bg-slate-800/80 text-slate-300",
        approved: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
        review: "border-amber-500/30 bg-amber-500/10 text-amber-300",
        missing: "border-orange-500/35 bg-orange-500/12 text-orange-300",
        blocked: "border-rose-500/35 bg-rose-500/12 text-rose-300",
        outline: "border-slate-700 text-slate-300",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
