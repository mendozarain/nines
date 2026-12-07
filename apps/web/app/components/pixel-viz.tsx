import type { ReactNode } from "react";
import { cn } from "~/lib/utils";

export type MeterTone = "blue" | "cyan" | "warn" | "neg" | "slate" | "violet";

const TONE_FILL: Record<MeterTone, string> = {
  blue: "bg-[var(--s1)]",
  cyan: "bg-[var(--s2)]",
  slate: "bg-[var(--s3)]",
  violet: "bg-[var(--s4)]",
  warn: "bg-[var(--warn)]",
  neg: "bg-[var(--neg)]",
};

export function BlockMeter({
  total = 24,
  filled,
  percent,
  tone = "blue",
  size = "md",
  label,
  valueText,
  className,
}: {
  total?: number;
  filled?: number;
  percent?: number;
  tone?: MeterTone;
  size?: "sm" | "md";
  label?: ReactNode;
  valueText?: ReactNode;
  className?: string;
}) {
  const count =
    filled != null
      ? Math.max(0, Math.min(total, Math.round(filled)))
      : Math.max(0, Math.min(total, Math.round(((percent ?? 0) / 100) * total)));

  return (
    <div className={cn("w-full", className)}>
      {label || valueText ? (
        <div className="mb-1.5 flex items-center justify-between gap-2 text-[12.5px] text-muted-foreground">
          <span className="truncate">{label}</span>
          <b className="shrink-0 font-medium tabular-nums text-foreground">{valueText}</b>
        </div>
      ) : null}
      <div className="flex gap-[3px]" aria-hidden="true">
        {Array.from({ length: total }).map((_, index) => (
          <i
            key={index}
            className={cn(
              "flex-1 rounded-[2px] transition-colors",
              size === "sm" ? "h-[10px]" : "h-[14px]",
              index < count ? TONE_FILL[tone] : "bg-[var(--empty)]",
            )}
          />
        ))}
      </div>
    </div>
  );
}

export function SeriesSquare({ tone = "blue", className }: { tone?: MeterTone; className?: string }) {
  return <i className={cn("inline-block h-[10px] w-[10px] shrink-0 rounded-[2px]", TONE_FILL[tone], className)} aria-hidden="true" />;
}

export function StatTile({
  label,
  value,
  valueClassName,
  className,
}: {
  label: string;
  value: ReactNode;
  valueClassName?: string;
  className?: string;
}) {
  return (
    <div className={cn("nines-tile px-3 py-2.5", className)}>
      <span className="mb-1.5 block text-[12px] font-medium text-muted-foreground">{label}</span>
      <b className={cn("block text-[15px] font-semibold tabular-nums text-foreground", valueClassName)}>{value}</b>
    </div>
  );
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  className,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-[2px] rounded-[10px] border border-border bg-surface-2 p-[3px]",
        className,
      )}
      role="tablist"
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(option.value)}
            className={cn(
              "rounded-[7px] px-3 py-1 text-[13px] font-medium transition-colors",
              active
                ? "bg-[var(--inv-bg)] text-[var(--inv-text)]"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export type PixelBarItem = {
  label: string;
  valueLabel: string;
  value: number;
  tone?: MeterTone;
};

const SERIES_ORDER: MeterTone[] = ["blue", "cyan", "slate", "violet"];

export function PixelBarChart({
  items,
  columns = 8,
  maxBlocks = 88,
  className,
}: {
  items: PixelBarItem[];
  columns?: number;
  maxBlocks?: number;
  className?: string;
}) {
  const maxVal = Math.max(...items.map((item) => item.value), 1);

  return (
    <div
      className={cn(
        "pixel-grid-bg relative flex h-[210px] items-end justify-around gap-4 px-2 pt-3",
        className,
      )}
    >
      {items.map((item, idx) => {
        const tone = item.tone ?? SERIES_ORDER[idx % SERIES_ORDER.length];
        const blocks = item.value <= 0 ? 0 : Math.max(columns, Math.round((item.value / maxVal) * maxBlocks));
        const rows = Math.ceil(blocks / columns);
        const cellCount = Math.min(blocks, rows * columns);

        return (
          <div key={item.label} className="flex min-w-0 flex-col items-center gap-2.5">
            <div
              className="grid gap-[3px]"
              style={{ gridTemplateColumns: `repeat(${columns}, 9px)` }}
              aria-hidden="true"
            >
              {Array.from({ length: cellCount }).map((_, cellIdx) => (
                <i
                  key={cellIdx}
                  className={cn("h-[9px] w-[9px] rounded-[1.5px]", TONE_FILL[tone])}
                />
              ))}
            </div>
            <span className="max-w-[140px] truncate text-center text-[12px] text-muted-foreground">
              {item.label} · {item.valueLabel}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export type TrendSeries = {
  name: string;
  tone: MeterTone;
  values: number[];
};

const TONE_STROKE: Record<MeterTone, string> = {
  blue: "var(--s1)",
  cyan: "var(--s2)",
  slate: "var(--s3)",
  violet: "var(--s4)",
  warn: "var(--warn)",
  neg: "var(--neg)",
};

export function DottedTrendChart({
  labels,
  series,
  className,
}: {
  labels: string[];
  series: TrendSeries[];
  className?: string;
}) {
  const width = 520;
  const height = 210;
  const padX = 12;
  const padTop = 26;
  const padBottom = 30;
  const plotH = height - padTop - padBottom;
  const maxVal = Math.max(
    1,
    ...series.flatMap((item) => item.values),
  );
  const count = Math.max(labels.length, 2);

  const xAt = (index: number) =>
    count <= 1 ? padX : padX + (index / (count - 1)) * (width - padX * 2);
  const yAt = (value: number) =>
    padTop + plotH - Math.max(0, Math.min(1, value / maxVal)) * plotH;

  const firstLabel = labels[0] ?? "";
  const midLabel = labels[Math.floor((labels.length - 1) / 2)] ?? "";
  const lastLabel = labels[labels.length - 1] ?? "";

  return (
    <div className={cn("w-full", className)}>
      <svg viewBox={`0 0 ${width} ${height}`} className="block h-[210px] w-full" role="img" aria-label="Sales trend chart">
        <g stroke="var(--line-dash)" strokeDasharray="2 5">
          <line x1="0" x2={width} y1="36" y2="36" />
          <line x1="0" x2={width} y1="96" y2="96" />
          <line x1="0" x2={width} y1="156" y2="156" />
        </g>

        {series.map((line, seriesIndex) => {
          const stroke = TONE_STROKE[line.tone];
          const pts = line.values.map((v, i) => `${xAt(i).toFixed(1)},${yAt(v).toFixed(1)}`).join(" ");
          return (
            <g key={line.name}>
              <polyline
                points={pts}
                fill="none"
                stroke={stroke}
                strokeWidth="2"
                strokeDasharray="1 5"
                strokeLinecap="round"
              />
              {line.values.map((v, i) => (
                <circle
                  key={i}
                  cx={xAt(i)}
                  cy={yAt(v)}
                  r={seriesIndex === 0 && i === line.values.length - 1 ? 4.5 : seriesIndex === 0 ? 3.2 : 2.8}
                  fill={stroke}
                />
              ))}
            </g>
          );
        })}

        <g fill="var(--text-muted)" fontSize="11" fontFamily="Geist, system-ui, sans-serif">
          <text x="4" y={height - 6}>{firstLabel}</text>
          {midLabel && midLabel !== firstLabel && midLabel !== lastLabel ? (
            <text x={width / 2} y={height - 6} textAnchor="middle">{midLabel}</text>
          ) : null}
          {lastLabel && lastLabel !== firstLabel ? (
            <text x={width - 4} y={height - 6} textAnchor="end">{lastLabel}</text>
          ) : null}
        </g>
      </svg>
    </div>
  );
}

export function PixelSkeleton({ rows = 3, className }: { rows?: number; className?: string }) {
  const widths = ["100%", "72%", "48%"];
  return (
    <div className={cn("grid gap-3 py-2", className)} role="status" aria-label="Loading">
      {Array.from({ length: rows }).map((_, rowIdx) => (
        <div key={rowIdx} className="flex gap-[3px]" style={{ width: widths[rowIdx % widths.length] }}>
          {Array.from({ length: 28 }).map((_, idx) => (
            <i
              key={idx}
              className="pixel-blink h-3 flex-1 rounded-[2px]"
              style={{ animationDelay: `${idx * 0.04}s` }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export function EndOfList({ label, className }: { label: string; className?: string }) {
  return (
    <div className={cn("flex items-center justify-center gap-3 py-3 text-[12.5px] text-[var(--faint)]", className)}>
      <span className="pixel-end-line flex-1" aria-hidden="true" />
      <span>{label}</span>
      <span className="pixel-end-line flex-1" aria-hidden="true" />
    </div>
  );
}
