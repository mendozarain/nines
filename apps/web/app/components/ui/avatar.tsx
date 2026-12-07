import { cn } from "~/lib/utils";

const palette = [
  "bg-[linear-gradient(135deg,#F5B38A,#D9779A)] text-[#2A0F0F]",
  "bg-[linear-gradient(135deg,#7CB8FF,#4D7BFF)] text-[#0A1433]",
  "bg-[linear-gradient(135deg,#6EE7B7,#22B8E6)] text-[#082421]",
  "bg-[linear-gradient(135deg,#FDE047,#F59E0B)] text-[#2C1804]",
  "bg-[linear-gradient(135deg,#C4B5FD,#7C5CFF)] text-[#170C33]",
];

function hashHue(value: string) {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  return hash % palette.length;
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

export function Avatar({
  name,
  className,
  size = "md",
}: {
  name: string;
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  const sizeClass = size === "sm" ? "h-8 w-8 text-[12px]" : size === "lg" ? "h-10 w-10 text-sm" : "h-9 w-9 text-[12.5px]";
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-semibold",
        sizeClass,
        palette[hashHue(name)],
        className,
      )}
      aria-hidden
    >
      {initials(name)}
    </span>
  );
}
