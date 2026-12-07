import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "~/lib/utils";

const badgeVariants = cva(
  "inline-flex h-[22px] items-center gap-1.5 rounded-[6px] px-2 text-[12px] font-medium whitespace-nowrap",
  {
    variants: {
      variant: {
        default: "bg-[var(--inv-bg)] text-[var(--inv-text)]",
        secondary: "bg-surface-3 text-[var(--text-2)]",
        outline: "border border-border bg-transparent text-[var(--text-2)]",
        destructive: "bg-[var(--neg-bg)] text-[var(--neg)]",
        success: "bg-[var(--pos-bg)] text-[var(--pos)]",
        warning: "bg-[var(--warn-bg)] text-[var(--warn)]",
        info: "bg-[var(--info-bg)] text-[var(--blue)]",
        neutral: "bg-surface-3 text-[var(--text-2)]",
      },
    },
    defaultVariants: { variant: "secondary" },
  },
);

function Badge({
  className,
  variant,
  dot = false,
  children,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & {
    dot?: boolean;
  }) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props}>
      {dot ? <i className="h-1.5 w-1.5 shrink-0 rounded-full bg-current" aria-hidden="true" /> : null}
      {children}
    </span>
  );
}

export { Badge, badgeVariants };
