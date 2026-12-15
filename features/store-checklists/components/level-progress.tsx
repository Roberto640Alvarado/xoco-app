import { cn } from "cn";
import type { ChecklistCount } from "../types/store-checklists.types";

/** "18 de 27" con su barra (verde hecho, rojo no): el avance de una lista. */
export function LevelProgress({ count, className }: { count: ChecklistCount; className?: string }) {
  const marked = count.done + count.no;
  const pct = (value: number) => (count.total ? (value / count.total) * 100 : 0);
  return (
    <div className={cn("flex w-full flex-col gap-1.5 sm:w-48", className)}>
      <span className="text-sm text-muted-foreground">
        <span className="font-semibold tabular-nums text-foreground">
          {marked} de {count.total}
        </span>{" "}
        revisadas{count.no > 0 && <span className="text-destructive"> · {count.no} no</span>}
      </span>
      <span className="flex h-2 w-full overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct(marked))} aria-label="Avance de la lista">
        <span className="h-full bg-emerald-500 transition-[width] duration-500" style={{ width: `${pct(count.done)}%` }} />
        <span className="h-full bg-destructive transition-[width] duration-500" style={{ width: `${pct(count.no)}%` }} />
      </span>
    </div>
  );
}
