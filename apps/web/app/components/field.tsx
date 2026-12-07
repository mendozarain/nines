import type { ReactNode } from "react";
import { Label } from "~/components/ui/label";

export function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={htmlFor} className="text-[12px] font-medium text-muted-foreground">
        {label}
      </Label>
      {children}
      {hint ? <p className="text-[12px] text-muted-foreground">{hint}</p> : null}
      {error ? <p className="text-[12.5px] text-[var(--neg)]">{error}</p> : null}
    </div>
  );
}

export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p className="rounded-[10px] bg-[var(--neg-bg)] px-3 py-2.5 text-[13px] font-medium text-[var(--neg)]" role="alert">
      {message}
    </p>
  );
}
