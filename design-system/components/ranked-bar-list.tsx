import { cn } from "cn";

export interface RankedBarItem {
  key: string | number;
  label: string;
  /** Valor que define el largo de la barra. */
  value: number;
  /** Lo que se lee a la derecha (ej. "42 u."). */
  valueLabel: string;
  /** Dato secundario debajo del nombre (ej. "$336.00"). */
  detail?: string;
  /** Color de la barra según lo que es (ej. efectivo contra tarjeta). Sin él: el primero fuerte, el resto suave. */
  color?: string;
  /** Etiqueta corta junto al nombre (ej. "Efectivo", "Tarjeta"), para no depender del color. */
  tag?: string;
}

interface RankedBarListProps {
  items: RankedBarItem[];
  /** Muestra el número de puesto (1, 2, 3…). Por defecto sí. */
  showRank?: boolean;
  className?: string;
}

/**
 * Ranking corto (top 5–10): posición, nombre, barra proporcional al primero
 * y el valor escrito. Se lee de arriba abajo como una lista, sin ejes; el
 * primero lleva el color fuerte y el resto uno más suave.
 */
export function RankedBarList({ items, showRank = true, className }: RankedBarListProps) {
  const max = Math.max(...items.map((item) => item.value), 0);
  return (
    // @container: en anchos chicos (celular) se esconde la etiqueta y todo se encoge sin salirse.
    <ol className={cn("@container flex min-w-0 flex-col gap-3", className)}>
      {items.map((item, index) => (
        <li key={item.key} className="flex min-w-0 items-center gap-3">
          {showRank && (
            <span
              className={cn(
                "flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums",
                index === 0 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
              )}
              aria-label={`Puesto ${index + 1}`}
            >
              {index + 1}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <div className="flex min-w-0 items-baseline justify-between gap-3">
              <span className="flex min-w-0 flex-1 items-center gap-2">
                <span className="min-w-0 truncate text-sm font-medium text-foreground" title={item.label}>
                  {item.label}
                </span>
                {item.tag && <span className="hidden shrink-0 rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground @md:inline">{item.tag}</span>}
              </span>
              <span className="shrink-0 text-sm font-semibold tabular-nums text-foreground">{item.valueLabel}</span>
            </div>
            <div className="mt-1.5 flex items-center gap-2">
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                <span
                  className="block h-full rounded-full"
                  style={{
                    width: `${max > 0 ? Math.max(4, (item.value / max) * 100) : 0}%`,
                    backgroundColor: item.color ?? (index === 0 ? "var(--color-chart-1)" : "var(--color-chart-2)"),
                  }}
                />
              </span>
              {item.detail && <span className="min-w-14 shrink-0 whitespace-nowrap text-right text-xs tabular-nums text-muted-foreground">{item.detail}</span>}
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
