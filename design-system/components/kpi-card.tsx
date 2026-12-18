import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "cn";
import { Skeleton } from "@/components/ui/skeleton";

export type KpiCardTone = "muted" | "up" | "down";

interface KpiCardProps {
  label: string;
  /** Valor ya formateado. */
  value: string;
  icon?: LucideIcon;
  /** Una línea de contexto debajo del número (ej. "29 días con ventas"). */
  footnote?: ReactNode;
  /** "up" / "down" pintan la línea de contexto en verde / ámbar con flecha,
   * para que la tendencia no dependa solo del color. */
  tone?: KpiCardTone;
  isLoading?: boolean;
  /** Con error muestra "—" en vez del valor (el mensaje lo da la gráfica). */
  isError?: boolean;
  className?: string;
}

/**
 * Tarjeta de un indicador: etiqueta con ícono a la derecha, el número grande
 * y una línea de contexto. Van en fila de 2 a 4 sobre las gráficas de un
 * reporte (ej. Tráfico › Visitas).
 */
export function KpiCard({ label, value, icon: Icon, footnote, tone = "muted", isLoading, isError, className }: KpiCardProps) {
  const Arrow = tone === "up" ? ArrowUpRight : tone === "down" ? ArrowDownRight : null;
  return (
    <div className={cn("flex min-w-0 flex-col gap-2.5 rounded-2xl border border-border bg-card p-5 shadow-xs", className)}>
      <div className="flex items-center justify-between gap-2">
        <p className="truncate text-sm font-medium text-muted-foreground">{label}</p>
        {Icon && <Icon className="size-4 shrink-0 text-muted-foreground/70" aria-hidden="true" />}
      </div>
      {isLoading ? (
        <Skeleton className="h-8 w-24" />
      ) : isError ? (
        <p className="text-3xl font-bold leading-none text-muted-foreground" aria-label="Sin dato">
          —
        </p>
      ) : (
        <p className="text-3xl font-bold leading-none tracking-tight tabular-nums text-foreground">{value}</p>
      )}
      {footnote && !isLoading && !isError && (
        <p
          className={cn(
            "flex items-center gap-1 text-[0.8125rem]",
            tone === "muted" && "text-muted-foreground",
            tone === "up" && "text-emerald-700 dark:text-emerald-400",
            tone === "down" && "text-amber-700 dark:text-amber-400",
          )}
        >
          {Arrow && <Arrow className="size-3.5 shrink-0" aria-hidden="true" />}
          <span className="min-w-0">{footnote}</span>
        </p>
      )}
    </div>
  );
}
