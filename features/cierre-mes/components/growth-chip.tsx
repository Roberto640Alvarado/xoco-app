import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "cn";
import { formatPercent } from "@/lib/format";

/** Cambio porcentual con flecha y signo (no solo color): verde si sube, ámbar si baja. */
export function GrowthChip({ value }: { value: number }) {
  const up = value >= 0;
  const Arrow = up ? ArrowUpRight : ArrowDownRight;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium tabular-nums",
        up ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "bg-amber-500/15 text-amber-800 dark:text-amber-200",
      )}
    >
      <Arrow className="size-3.5" aria-hidden="true" />
      {up ? "+" : "−"}
      {formatPercent(Math.abs(value))}
    </span>
  );
}
