import { cn } from "~/lib/utils";

const PALETTE: Record<string, string> = {
  k: "var(--text-2)",
  w: "var(--surface-3)",
  b: "var(--s1)",
  c: "var(--s2)",
  y: "var(--warn)",
  p: "var(--pos)",
  l: "var(--lime)",
  g: "var(--text-muted)",
  r: "var(--neg)",
};

export type PixelArtKind =
  | "pump"
  | "coins"
  | "receipt"
  | "done"
  | "search"
  | "drum"
  | "plug"
  | "cat";

const ART: Record<PixelArtKind, string[]> = {
  // Pumpy — smiling fuel pump ("No sales yet")
  pump: [
    "..kkkkkkkkkk....",
    "..kbbbbbbbbk....",
    "..kbwwwwwwbk.kk.",
    "..kbwkwwkwbk..k.",
    "..kbwwwwwwbk..k.",
    "..kbwkwwkwbk..k.",
    "..kbwwkkwwbk..k.",
    "..kbwwwwwwbk..k.",
    "..kbbbbbbbbkkkk.",
    "..kbbbbbbbbk..k.",
    "..kbbllllbbk..k.",
    "..kbbbbbbbbk.kk.",
    "..kbbbbbbbbk.k..",
    ".kkkkkkkkkkkk...",
    ".kggggggggggk...",
    ".kkkkkkkkkkkk...",
  ],
  // Coins — smiling coin stack ("Nobody owes you a peso")
  coins: [
    "...l......l.",
    "..lll....lll",
    "...l......l.",
    "............",
    "..kkkkkkkk..",
    ".kyyyyyyyyk.",
    ".kyykyykyyk.",
    ".kyyykkyyyk.",
    ".kkkkkkkkkk.",
    ".kyyyyyyyyk.",
    ".kkkkkkkkkk.",
    ".kyyyyyyyyk.",
    ".kkkkkkkkkk.",
  ],
  // Receipt — receipt with a green tick ("No expenses yet")
  receipt: [
    "..kkkkkkkk..",
    "..kwwwwwwk..",
    "..kwggggwk..",
    "..kwwwwwwk..",
    "..kwgggwwk..",
    "..kwwwwwwk..",
    "..kwwwwpwk..",
    "..kwpwpwwk..",
    "..kwwpwwwk..",
    "..kwwwwwwk..",
    "..kwkwkwkk..",
    "...k.k.k....",
  ],
  // All done — check badge with lime sparkles ("All caught up")
  done: [
    "l..........l",
    "...kkkkkk...",
    "..kppppppk..",
    ".kpppppppwk.",
    ".kppppppwpk.",
    ".kpwpppwppk.",
    ".kppwpwpppk.",
    ".kpppwppppk.",
    "..kppppppk..",
    "...kkkkkk...",
    "l..........l",
  ],
  // Hmm — puzzled magnifier ("No results")
  search: [
    "..kkkkk.....",
    ".kwwwwwk....",
    "kwwwwwwwk...",
    "kwkwwwkwk...",
    "kwwwwwwwk...",
    "kwwkkkwwk...",
    ".kwwwwwk....",
    "..kkkkkbb...",
    ".......bbb..",
    "........bbb.",
    ".........bb.",
  ],
  // Sleepy drum — fuel drum with zzz ("No deliveries yet")
  drum: [
    ".........kkk",
    "..........k.",
    ".........k..",
    ".........kkk",
    ".kkkkkkkk...",
    "kcccccccck..",
    "kkkkkkkkkk..",
    "kbbbbbbbbk..",
    "kbkkbbkkbk..",
    "kbbbbbbbbk..",
    "kbbbkkbbbk..",
    "kkkkkkkkkk..",
    "kbbbbbbbbk..",
    "kkkkkkkkkk..",
  ],
  // Unplugged — cable ("Not connected / not set up")
  plug: [
    "..k.k.......",
    "..k.k.......",
    ".kkkkk......",
    ".kgggk......",
    ".kgggk..r.r.",
    "..kgk....r..",
    "...k....r.r.",
    "...k........",
    "...k...kkkkk",
    "...kkkkkgggk",
    ".......kgggk",
    ".......kkkkk",
  ],
  // Station cat — 404 / offline
  cat: [
    ".k......k...",
    ".kk....kk...",
    ".kwk..kwk...",
    ".kwwkkwwk...",
    "kwwwwwwwwk..",
    "kwbwwwwbwk..",
    "kwwwyywwwk..",
    "kwwwwwwwwk.k",
    ".kwwwwwwk..k",
    ".kwwwwwwwk.k",
    ".kwwwwwwwwkk",
    ".kkkkkkkkkk.",
  ],
};

export function PixelArt({
  kind,
  px = 7,
  className,
}: {
  kind: PixelArtKind;
  px?: number;
  className?: string;
}) {
  const rows = ART[kind];
  const width = Math.max(...rows.map((row) => row.length));
  const height = rows.length;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width={width * px}
      height={height * px}
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      {rows.map((row, y) =>
        [...row].map((cell, x) => {
          const fill = PALETTE[cell];
          if (!fill) return null;
          return <rect key={`${x}-${y}`} x={x} y={y} width={1.03} height={1.03} fill={fill} />;
        }),
      )}
    </svg>
  );
}

export function BrandMark({
  className,
  showWordmark = true,
  size = "md",
}: {
  className?: string;
  showWordmark?: boolean;
  size?: "md" | "lg";
}) {
  const box = size === "lg" ? "h-9 w-9 rounded-[10px]" : "h-[26px] w-[26px] rounded-[8px]";
  const dot = size === "lg" ? "h-[5px] w-[5px]" : "h-[4px] w-[4px]";
  const gap = size === "lg" ? "gap-[2.5px]" : "gap-[2px]";

  return (
    <span className={cn("inline-flex items-center gap-[9px] font-semibold text-foreground", className)}>
      <span
        className={cn(
          "grid shrink-0 grid-cols-3 place-content-center bg-[var(--blue)]",
          box,
          gap,
        )}
        aria-hidden="true"
      >
        {Array.from({ length: 9 }).map((_, index) => (
          <b
            key={index}
            className={cn(
              "rounded-[1px] bg-white",
              dot,
              (index === 1 || index === 3 || index === 5 || index === 7) && "opacity-45",
            )}
          />
        ))}
      </span>
      {showWordmark ? (
        <span className={cn("tracking-[-0.02em]", size === "lg" ? "text-[22px]" : "text-[15px]")}>nines</span>
      ) : null}
    </span>
  );
}
