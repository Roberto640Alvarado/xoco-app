import type { LucideIcon } from "lucide-react";
import { cn } from "cn";

interface GoalProgressProps {
  label: string;
  icon?: LucideIcon;
  /** Valor real a la fecha, ya formateado. */
  actual: string;
  /** Meta, ya formateada; null si todavía no hay meta configurada. */
  target: string | null;
  /** Alcance en puntos (85.2 = 85.2%); null sin meta. */
  reachPercent: number | null;
  /**
   * Dónde se debería ir a esta altura del mes (en puntos). Dibuja una marca
   * en la barra y dice si se va adelantado o atrasado.
   */
  expectedPercent?: number | null;
  /** Lo que falta para la meta, ya formateado (ej. "Faltan $27,600"). */
  remaining?: string | null;
  /** Aclaración corta debajo (ej. "Real del mes hasta ayer"). */
  hint?: string;
  className?: string;
}

/**
 * Avance contra una meta: % grande, barra de alcance, real y meta. Con
 * `expectedPercent` la barra lleva una marca de "a esta fecha deberías ir
 * aquí" y el texto dice "Vas al ritmo / Vas atrás", así se entiende sin
 * hacer cuentas. Ámbar por debajo del ritmo, verde al ritmo o cumplida; el
 * estado va también en texto. Sin meta dice "Sin meta" en vez de 0%.
 */
export function GoalProgress({ label, icon: Icon, actual, target, reachPercent, expectedPercent, remaining, hint, className }: GoalProgressProps) {
  const reached = reachPercent !== null && reachPercent >= 100;
  const onPace = reachPercent !== null && (reached || expectedPercent == null || reachPercent >= expectedPercent);
  const width = reachPercent === null ? 0 : Math.min(100, Math.max(0, reachPercent));
  const pace =
    reachPercent === null
      ? null
      : reached
        ? "¡Meta cumplida!"
        : expectedPercent == null
          ? null
          : reachPercent >= expectedPercent
            ? `Vas al ritmo (deberías ir en ${expectedPercent.toFixed(0)}%)`
            : `Vas atrás: a esta fecha deberías ir en ${expectedPercent.toFixed(0)}%`;

  return (
    <div className={cn("flex flex-col gap-2.5 rounded-2xl border border-border bg-card p-4", className)}>
      <div className="flex items-start justify-between gap-2">
        <p className="flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground">
          {Icon && <Icon className="size-4 shrink-0" aria-hidden="true" />}
          <span className="leading-tight">{label}</span>
        </p>
        <span className={cn("shrink-0 text-xl font-semibold leading-none tabular-nums", reachPercent === null ? "text-base text-muted-foreground" : onPace ? "text-emerald-700 dark:text-emerald-300" : "text-amber-700 dark:text-amber-300")}>
          {reachPercent === null ? "Sin meta" : `${reachPercent.toFixed(0)}%`}
        </span>
      </div>
      <div
        className="relative h-2.5 w-full rounded-full bg-muted"
        role="progressbar"
        aria-label={`Alcance de ${label}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={reachPercent === null ? undefined : Math.round(width)}
        aria-valuetext={pace ?? undefined}
      >
        <div className={cn("h-full rounded-full transition-[width] duration-500", onPace ? "bg-emerald-500" : "bg-amber-500")} style={{ width: `${width}%` }} />
        {expectedPercent != null && reachPercent !== null && !reached && (
          <span className="absolute -top-1 h-[18px] w-0.5 -translate-x-1/2 rounded-full bg-foreground/70" style={{ left: `${Math.min(100, Math.max(0, expectedPercent))}%` }} title={`A esta fecha deberías ir en ${expectedPercent.toFixed(0)}%`} aria-hidden="true" />
        )}
      </div>
      {pace && <p className={cn("text-xs font-medium", onPace ? "text-emerald-700 dark:text-emerald-300" : "text-amber-800 dark:text-amber-200")}>{pace}</p>}
      <p className="flex flex-wrap items-baseline justify-between gap-x-3 text-xs text-muted-foreground">
        <span>
          Real <span className="font-medium tabular-nums text-foreground">{actual}</span>
        </span>
        <span>
          Meta <span className="font-medium tabular-nums text-foreground">{target ?? "—"}</span>
        </span>
      </p>
      {remaining && !reached && <p className="text-xs text-muted-foreground">{remaining}</p>}
      {hint && <p className="text-[11px] text-muted-foreground/80">{hint}</p>}
    </div>
  );
}
