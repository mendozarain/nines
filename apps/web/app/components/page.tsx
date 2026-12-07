import type { ReactNode } from "react";
import { Link } from "react-router";
import { describeOverShort, formatCentavos } from "@nines/shared";
import { EmptyState } from "~/components/empty-state";
import { PixelSkeleton } from "~/components/pixel-viz";
import { cn } from "~/lib/utils";

export { EmptyState };

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="grid gap-1.5">
        <h1 className="text-[28px] font-semibold leading-[1.15] tracking-[-0.02em] text-foreground">{title}</h1>
        {description ? <p className="max-w-2xl text-[14px] leading-relaxed text-muted-foreground">{description}</p> : null}
      </div>
      {action ? <div className="flex flex-wrap items-center gap-2">{action}</div> : null}
    </div>
  );
}

export function Money({ value, className }: { value: string; className?: string }) {
  return <span className={cn("tabular-nums", className)}>{formatCentavos(value)}</span>;
}

export function OverShort({ value, className }: { value: string; className?: string }) {
  const described = describeOverShort(value);
  return (
    <span
      className={cn(
        "font-medium tabular-nums",
        described.tone === "short" && "text-[var(--neg)]",
        described.tone === "over" && "text-[var(--pos)]",
        described.tone === "even" && "text-muted-foreground",
        className,
      )}
    >
      {described.label}
    </span>
  );
}

export function StatCard({
  label,
  value,
  hint,
  href,
  testId,
}: {
  label: string;
  value: string;
  hint?: string;
  href?: string;
  testId?: string;
}) {
  const body = (
    <>
      <p className="text-[12px] font-medium text-muted-foreground">{label}</p>
      <p className="mt-2 text-[28px] font-semibold leading-none tracking-[-0.03em] tabular-nums text-foreground" data-testid={testId}>
        {value}
      </p>
      {hint ? <p className="mt-2 text-[12.5px] text-muted-foreground">{hint}</p> : null}
    </>
  );
  if (href) {
    return (
      <Link to={href} className="nines-metric p-5">
        {body}
      </Link>
    );
  }
  return <div className="nines-panel p-5">{body}</div>;
}

export function LoadingBlock({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="nines-panel p-5" role="status">
      <p className="mb-3 text-[12px] font-medium text-muted-foreground">{label}</p>
      <PixelSkeleton rows={3} />
    </div>
  );
}

export function EntityCell({
  name,
  subtitle,
  monoSubtitle = false,
}: {
  name: string;
  subtitle?: string;
  monoSubtitle?: boolean;
}) {
  return (
    <div className="min-w-0">
      <p className="truncate text-[14px] font-semibold text-foreground">{name}</p>
      {subtitle ? (
        <p className={cn("truncate text-[12.5px] text-muted-foreground", monoSubtitle && "font-mono text-[12px]")}>
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}
