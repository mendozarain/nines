import * as React from "react";
import { cn } from "~/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      className={cn(
        "flex h-10 w-full rounded-[10px] border border-border bg-surface-2 px-3 py-2 text-[14px] text-foreground outline-none transition-colors placeholder:text-muted-foreground hover:border-[var(--line-2)] focus:border-[var(--blue)] focus:ring-0 focus:shadow-[0_0_0_3px_var(--info-bg)] disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
