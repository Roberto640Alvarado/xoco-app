import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowRight, ArrowUpRight } from "lucide-react";
import { cn } from "cn";

interface TrendStatProps {
  label: string;
  icon?: LucideIcon;
  /** Valor del período, ya formateado (ej. "$5,820.50"). */
  value: string;
  /** % de cambio contra el período anterior, en puntos (11.7 = +11.7%). null sin dato anterior. */
  changePercent: number | null;
  /** Valor del período anterior, ya formateado. */
  previousValue: string;
  /** Con qué se compara, en minúscula: "la semana pasada". */
  comparedTo?: string;
  className?: string;
}

/**
 * Un número grande con su tendencia dicha en palabras: "▲ 11.7% más que la
 * semana pasada". Flecha + signo + texto, así no depende del color (verde
 * sube, ámbar baja). Debajo, el valor anterior para tener la referencia.
 */
export function TrendStat({ label, icon: Icon, value, changePercent, previousValue, comparedTo = "la semana pasada", className }: TrendStatProps) {
  const direction = changePercent === null ? "none" : changePercent > 0.05 ? "up" : changePercent < -0.05 ? "down" : "flat";
  const Arrow = direction === "up" ? ArrowUpRight : direction === "down" ? ArrowDownRight : ArrowRight;
  const sentence =
    direction === "none"
      ? `Sin datos de ${comparedTo}`
      : direction === "flat"
        ? `Igual que ${comparedTo}`
        : `${Math.abs(changePercent as number).toFixed(1)}% ${direction === "up" ? "más" : "menos"} que ${comparedTo}`;

  return (
    <div className={cn("flex min-w-0 flex-col gap-2 rounded-2xl border border-border bg-card p-4", className)}>
      <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
        {Icon && <Icon className="size-4 shrink-0" aria-hidden="true" />}
        {label}
      </p>
      <p className="text-[1.75rem] font-semibold leading-none tracking-tight tabular-nums text-foreground">{value}</p>
      <p
        className={cn(
          "flex w-fit items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
          direction === "up" && "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
          direction === "down" && "bg-amber-500/15 text-amber-800 dark:text-amber-200",
          (direction === "flat" || direction === "none") && "bg-muted text-muted-foreground",
        )}
      >
        {direction !== "none" && <Arrow className="size-3.5 shrink-0" aria-hidden="true" />}
        {sentence}
      </p>
      <p className="text-xs text-muted-foreground">
        Antes: <span className="font-medium tabular-nums text-foreground">{previousValue}</span>
      </p>
    </div>
  );
}
