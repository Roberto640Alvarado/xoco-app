import { cn } from "cn";

export interface SplitBarSegment {
  label: string;
  value: number;
  /** Valor ya formateado (ej. "$2,100.00"). */
  valueLabel: string;
  /** Color de la parte (token de gráfica, ej. "var(--color-chart-1)"). */
  color: string;
}

interface SplitBarProps {
  segments: SplitBarSegment[];
  /** Total ya formateado, para la línea de abajo. */
  totalLabel?: string;
  className?: string;
}

/**
 * Cómo se reparte un total en pocas partes (2–4), ej. efectivo vs. otros
 * medios. Una barra dividida con 2px de separación y, debajo, cada parte con
 * su muestra de color, nombre, % y monto escritos: se entiende sin leer el
 * color ni pasar el cursor. Mejor que un pastel para comparar partes.
 */
export function SplitBar({ segments, totalLabel, className }: SplitBarProps) {
  const total = segments.reduce((sum, segment) => sum + Math.max(0, segment.value), 0);
  const parts = segments.map((segment) => ({ ...segment, percent: total > 0 ? (Math.max(0, segment.value) / total) * 100 : 0 }));
  const summary = parts.map((part) => `${part.label} ${part.percent.toFixed(0)}% (${part.valueLabel})`).join(", ");

  return (
    <div className={cn("@container flex flex-col gap-3", className)}>
      <div role="img" aria-label={summary} className="flex h-4 w-full gap-0.5 overflow-hidden rounded-full bg-muted">
        {parts
          .filter((part) => part.percent > 0)
          .map((part) => (
            <span key={part.label} title={`${part.label}: ${part.percent.toFixed(1)}% · ${part.valueLabel}`} className="h-full first:rounded-l-full last:rounded-r-full" style={{ width: `${part.percent}%`, backgroundColor: part.color }} />
          ))}
      </div>
      <ul className="grid gap-2 @sm:grid-cols-2">
        {parts.map((part) => (
          <li key={part.label} className="flex items-center gap-2.5 rounded-xl bg-muted/40 px-3 py-2">
            <span className="size-3 shrink-0 rounded-sm" style={{ backgroundColor: part.color }} aria-hidden="true" />
            <span className="min-w-0 flex-1">
              <span className="block text-sm leading-tight text-foreground">{part.label}</span>
              <span className="block text-xs tabular-nums text-muted-foreground">{part.valueLabel}</span>
            </span>
            <span className="text-lg font-semibold tabular-nums text-foreground">{part.percent.toFixed(0)}%</span>
          </li>
        ))}
      </ul>
      {totalLabel && <p className="text-xs text-muted-foreground">Total: <span className="font-medium tabular-nums text-foreground">{totalLabel}</span></p>}
    </div>
  );
}
