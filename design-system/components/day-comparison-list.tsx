import type { LucideIcon } from "lucide-react";
import { cn } from "cn";
import { ChangeIndicator } from "./change-indicator";

export interface DayComparisonMetric {
  /** Valor de este período; null si el día todavía no llega. */
  current: number | null;
  previous: number;
}

export interface DayComparisonRow {
  key: string;
  /** Ej. "Sáb 12". */
  label: string;
  /** Un valor por columna, en el mismo orden que `columns`. */
  metrics: DayComparisonMetric[];
}

export interface DayComparisonColumn {
  label: string;
  icon?: LucideIcon;
  format: (value: number) => string;
}

interface DayComparisonListProps {
  columns: DayComparisonColumn[];
  rows: DayComparisonRow[];
  /** Cómo se llama el período anterior en la leyenda: "Semana pasada". */
  previousName?: string;
  currentName?: string;
  className?: string;
}

function ratioChange(current: number, previous: number): number | null {
  if (previous === 0) return null;
  return (current - previous) / previous;
}

/**
 * Comparación día por día en filas, más fácil de leer que dos gráficas: cada
 * día dice su número, si subió o bajó (flecha + %) y dos barritas (este
 * período oscuro, el anterior claro) a la misma escala en toda la columna.
 * Los días que aún no llegan van en una línea gris con la referencia de la
 * semana pasada, sin ceros engañosos. En pantalla
 * angosta cada día se vuelve una tarjeta con las columnas lado a lado.
 */
export function DayComparisonList({ columns, rows, previousName = "Semana pasada", currentName = "Esta semana", className }: DayComparisonListProps) {
  const maxByColumn = columns.map((_, index) => Math.max(1, ...rows.flatMap((row) => [row.metrics[index]?.current ?? 0, row.metrics[index]?.previous ?? 0])));
  const gridCols = { gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` };

  return (
    <div className={cn("@container flex min-w-0 flex-col gap-2", className)}>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-4 rounded-full bg-chart-1" aria-hidden="true" />
          {currentName}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-4 rounded-full bg-chart-2" aria-hidden="true" />
          {previousName}
        </span>
      </div>

      <div className="hidden gap-4 border-b border-border px-1 pb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase @md:grid @md:grid-cols-[5.5rem_1fr]">
        <span>Día</span>
        <div className="grid gap-4" style={gridCols}>
          {columns.map((column) => (
            <span key={column.label} className="inline-flex items-center gap-1.5">
              {column.icon && <column.icon className="size-3.5" aria-hidden="true" />}
              {column.label}
            </span>
          ))}
        </div>
      </div>

      <ul className="flex flex-col">
        {rows.map((row) => {
          const pending = row.metrics.every((metric) => metric.current === null);
          // Día que aún no llega: una sola línea con la referencia de la semana pasada.
          if (pending) {
            return (
              <li key={row.key} className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-border/70 px-1 py-2 text-xs text-muted-foreground last:border-b-0">
                <span className="text-sm font-medium text-foreground/70">{row.label}</span>
                <span className="rounded-full bg-muted px-2 py-0.5 text-[11px]">Aún no llega</span>
                <span className="tabular-nums">
                  {previousName}:{" "}
                  {columns.map((column, index) => (row.metrics[index] ? `${column.format(row.metrics[index].previous)} ${column.label.toLowerCase()}` : "")).filter(Boolean).join(" · ")}
                </span>
              </li>
            );
          }
          return (
            <li
              key={row.key}
              className={cn(
                "flex flex-col gap-2 border-b border-border/70 px-1 py-3 last:border-b-0 @md:grid @md:grid-cols-[5.5rem_1fr] @md:items-center @md:gap-4",
              )}
            >
              <span className="text-sm font-semibold text-foreground">{row.label}</span>
              <div className="grid gap-4" style={gridCols}>
                {columns.map((column, index) => {
                  const metric = row.metrics[index];
                  if (!metric) return <span key={column.label} />;
                  const max = maxByColumn[index];
                  return (
                    <div key={column.label} className="flex min-w-0 flex-col gap-1.5">
                      <span className="text-[11px] text-muted-foreground @md:hidden">{column.label}</span>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className={cn("text-base font-semibold tabular-nums", metric.current === null ? "text-muted-foreground" : "text-foreground")}>
                          {metric.current === null ? "—" : column.format(metric.current)}
                        </span>
                        {metric.current !== null && <ChangeIndicator diff={metric.current - metric.previous} pct={ratioChange(metric.current, metric.previous)} />}
                      </div>
                      <div className="flex flex-col gap-1" aria-hidden="true">
                        <span className="h-1.5 rounded-full bg-muted">
                          <span className="block h-full rounded-full bg-chart-1" style={{ width: `${((metric.current ?? 0) / max) * 100}%` }} />
                        </span>
                        <span className="h-1.5 rounded-full bg-muted">
                          <span className="block h-full rounded-full bg-chart-2" style={{ width: `${(metric.previous / max) * 100}%` }} />
                        </span>
                      </div>
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {previousName}: <span className="font-medium text-foreground">{column.format(metric.previous)}</span>
                      </span>
                    </div>
                  );
                })}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
