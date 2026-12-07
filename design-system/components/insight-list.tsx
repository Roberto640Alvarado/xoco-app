import type { LucideIcon } from "lucide-react";
import { AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { cn } from "cn";

export type InsightTone = "good" | "warning" | "info";

export interface Insight {
  key: string;
  tone: InsightTone;
  /** La idea en una frase corta, en palabras de la tienda. */
  title: string;
  /** Detalle opcional (cifras de apoyo). */
  detail?: string;
  /** Ícono propio; por defecto el del tono. */
  icon?: LucideIcon;
}

const TONE: Record<InsightTone, { icon: LucideIcon; badge: string; label: string }> = {
  good: { icon: CheckCircle2, badge: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300", label: "Bien" },
  warning: { icon: AlertTriangle, badge: "bg-amber-500/15 text-amber-800 dark:text-amber-200", label: "A cuidar" },
  info: { icon: Info, badge: "bg-sky-500/10 text-sky-700 dark:text-sky-300", label: "Dato" },
};

/**
 * "Lo más importante" de un período, en frases cortas: cada una con ícono y
 * etiqueta de tono (Bien / A cuidar / Dato), así se entiende sin depender del
 * color. Para que cualquiera capte la semana de un vistazo antes de ver gráficas.
 */
export function InsightList({ items, className }: { items: Insight[]; className?: string }) {
  if (items.length === 0) return null;
  return (
    <ul className={cn("flex flex-col gap-2", className)}>
      {items.map((item) => {
        const tone = TONE[item.tone];
        const Icon = item.icon ?? tone.icon;
        return (
          <li key={item.key} className="flex items-start gap-3 rounded-xl border border-border/70 bg-card px-3 py-2.5">
            <span className={cn("mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full", tone.badge)} aria-hidden="true">
              <Icon className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium leading-snug text-foreground">
                <span className="sr-only">{tone.label}: </span>
                {item.title}
              </p>
              {item.detail && <p className="mt-0.5 text-xs leading-snug text-muted-foreground">{item.detail}</p>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
