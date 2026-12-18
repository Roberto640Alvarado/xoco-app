"use client";

import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "cn";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPercent } from "@/lib/format";
import type { MonthCloseSection } from "../lib/aggregate";

interface MonthCloseSectionCardProps {
  title: string;
  icon: LucideIcon;
  previousMonthLabel: string; // ej. "Noviembre"
  closeMonthLabel: string; // ej. "Cierre Diciembre"
  section: MonthCloseSection;
  isLoading: boolean;
  isError: boolean;
  errorMessage?: string;
  formatValue: (value: number) => string;
}

/**
 * Una de las 3 secciones de "Cierre del mes" (Tráfico / Venta / Ticket
 * promedio) como card: el cierre en grande, su cambio contra el mes anterior
 * (flecha + signo, no solo color) y la barra de alcance contra la meta.
 */
export function MonthCloseSectionCard({
  title,
  icon: Icon,
  previousMonthLabel,
  closeMonthLabel,
  section,
  isLoading,
  isError,
  errorMessage,
  formatValue,
}: MonthCloseSectionCardProps) {
  const { previousTotal, closeTotal, growthPercent, target, reachPercent } = section;
  const up = growthPercent != null && growthPercent >= 0;
  const Arrow = up ? ArrowUpRight : ArrowDownRight;
  const reached = reachPercent != null && reachPercent >= 1;

  return (
    <section className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-5">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-foreground">{title}</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">{closeMonthLabel}</p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-9 w-32" />
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-2 w-full" />
        </div>
      ) : isError ? (
        <p className="text-sm text-destructive">No se pudo cargar{errorMessage ? `: ${errorMessage}` : "."}</p>
      ) : (
        <>
          <div className="flex flex-col gap-2">
            <p className="text-3xl font-bold leading-none tracking-tight tabular-nums text-foreground">
              {closeTotal != null ? formatValue(closeTotal) : "—"}
            </p>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              {growthPercent != null ? (
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium tabular-nums",
                    up ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "bg-amber-500/15 text-amber-800 dark:text-amber-200",
                  )}
                >
                  <Arrow className="size-3.5" aria-hidden="true" />
                  {up ? "+" : "−"}
                  {formatPercent(Math.abs(growthPercent))}
                </span>
              ) : null}
              <span className="text-muted-foreground">
                vs {previousMonthLabel}: <span className="font-medium tabular-nums text-foreground">{previousTotal != null ? formatValue(previousTotal) : "—"}</span>
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2 border-t border-border pt-4">
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="text-muted-foreground">
                Meta <span className="font-medium tabular-nums text-foreground">{target != null ? formatValue(target) : "sin definir"}</span>
              </span>
              <span className={cn("font-semibold tabular-nums", reached ? "text-emerald-700 dark:text-emerald-400" : "text-foreground")}>
                {formatPercent(reachPercent)}
              </span>
            </div>
            <div
              role="progressbar"
              aria-label={`Alcance de la meta de ${title}`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={reachPercent != null ? Math.round(reachPercent * 100) : undefined}
              className="h-2 w-full rounded-full bg-muted"
            >
              <div
                className={cn("h-2 rounded-full", reached ? "bg-emerald-600" : "bg-[var(--color-chart-1)]")}
                style={{ width: `${Math.min(reachPercent ?? 0, 1) * 100}%` }}
              />
            </div>
            <p className="text-xs text-muted-foreground">{reachPercent == null ? "Sin meta para comparar" : reached ? "Meta cumplida" : "Alcance de la meta"}</p>
          </div>
        </>
      )}
    </section>
  );
}
