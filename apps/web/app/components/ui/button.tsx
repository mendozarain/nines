import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "~/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[10px] border text-[13.5px] font-medium transition-colors disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "border-[var(--inv-bg)] bg-[var(--inv-bg)] text-[var(--inv-text)] hover:opacity-90",
        blue: "border-[var(--blue)] bg-[var(--blue)] text-white hover:bg-[var(--blue-2)]",
        destructive:
          "border-transparent bg-[var(--neg-bg)] text-[var(--neg)] hover:bg-[var(--neg)] hover:text-white",
        outline:
          "border-border bg-surface-2 text-foreground hover:border-[var(--line-2)] hover:bg-surface-3",
        secondary:
          "border-border bg-surface-2 text-foreground hover:border-[var(--line-2)] hover:bg-surface-3",
        ghost:
          "border-transparent bg-transparent text-[var(--text-2)] hover:bg-surface-2 hover:text-foreground",
        link: "rounded-none border-transparent bg-transparent text-[var(--blue)] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-3.5",
        sm: "h-7 rounded-[8px] px-2.5 text-[12.5px]",
        lg: "h-[42px] px-[18px] text-[14px]",
        icon: "h-9 w-9 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot : "button";
  return <Comp className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}

export { Button, buttonVariants };
