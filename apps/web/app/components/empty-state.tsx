import type { ReactNode } from "react";
import { PixelArt, type PixelArtKind } from "~/components/pixel-art";
import { cn } from "~/lib/utils";

export function EmptyState({
  title,
  description,
  action,
  art,
  artPx = 7,
  className,
}: {
  title: string;
  description: string;
  action?: ReactNode;
  art?: PixelArtKind;
  artPx?: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "nines-panel flex flex-col items-center justify-center px-6 py-12 text-center",
        className,
      )}
    >
      {art ? <PixelArt kind={art} px={artPx} className="mb-3" /> : null}
      <h2 className="text-[16px] font-semibold tracking-[-0.015em] text-foreground">{title}</h2>
      <p className="mx-auto mt-1.5 max-w-[360px] text-[13.5px] leading-relaxed text-muted-foreground">{description}</p>
      {action ? <div className="mt-4 flex flex-wrap items-center justify-center gap-2">{action}</div> : null}
    </div>
  );
}
