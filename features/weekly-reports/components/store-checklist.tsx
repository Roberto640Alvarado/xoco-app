"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { BellRing, Check, ListChecks, Loader2, PartyPopper } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { PublishedChecklistItem } from "../types/weekly-reports.types";

interface StoreChecklistProps {
  items: PublishedChecklistItem[];
  /** Marcar / desmarcar. Sin esto (vista previa) la lista es solo de lectura. */
  onToggle?: (item: PublishedChecklistItem, done: boolean) => void;
  /** Tarea que se está guardando. */
  pendingId?: string | null;
  /** Aviso tras marcar una tarea (ej. que se notificó a los administradores). */
  notice?: string | null;
  /** Mensaje de error si no se pudo guardar. */
  errorMessage?: string | null;
}

/**
 * Checklist de la semana tal como lo ve la tienda: tareas grandes y fáciles
 * de tocar, con su detalle. Al marcar una, se avisa a Admin y Finanzas (la
 * pantalla lo dice). Las hechas muestran cuándo; se pueden desmarcar con un
 * botón aparte, para no quitarlas por accidente.
 */
export function StoreChecklist({ items, onToggle, pendingId, notice, errorMessage }: StoreChecklistProps) {
  const reduce = useReducedMotion();
  const done = items.filter((item) => item.done).length;
  const total = items.length;
  const percent = total ? Math.round((done / total) * 100) : 0;
  const allDone = total > 0 && done === total;
  const readOnly = !onToggle;

  return (
    <section aria-labelledby="checklist-semana-titulo" className="rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <ListChecks className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h3 id="checklist-semana-titulo" className="text-base font-semibold text-foreground">
              Tareas de la semana
            </h3>
            <p className="text-sm text-muted-foreground">
              {readOnly ? "La tienda las marca cuando las haga y te llega el aviso." : "Márcalas cuando las hagas: avisamos a los administradores."}
            </p>
          </div>
        </div>
        <div className="flex w-full flex-col gap-1.5 sm:w-auto sm:min-w-[9rem] sm:items-end">
          <span className="text-sm font-semibold tabular-nums text-foreground">
            {done} de {total} <span className="font-normal text-muted-foreground">{total === 1 ? "hecha" : "hechas"}</span>
          </span>
          <span className="h-2 w-full overflow-hidden rounded-full bg-muted sm:w-36" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} aria-label="Avance del checklist">
            <motion.span
              className={cn("block h-full rounded-full", allDone ? "bg-emerald-500" : "bg-primary")}
              initial={false}
              animate={{ width: `${percent}%` }}
              transition={{ duration: reduce ? 0 : 0.4, ease: "easeOut" }}
            />
          </span>
        </div>
      </header>

      <AnimatePresence initial={false}>
        {(notice || errorMessage) && (
          <motion.p
            key={errorMessage ?? notice}
            role="status"
            aria-live="polite"
            initial={reduce ? false : { opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={cn(
              "mt-4 flex items-start gap-2 rounded-xl px-3 py-2.5 text-sm",
              errorMessage ? "bg-destructive/10 text-destructive" : "bg-emerald-500/10 text-emerald-800 dark:text-emerald-200",
            )}
          >
            <BellRing className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {errorMessage ?? notice}
          </motion.p>
        )}
      </AnimatePresence>

      <ul className="mt-4 flex flex-col gap-2">
        {items.map((item, index) => {
          const saving = pendingId === item.id;
          return (
            <li key={item.id}>
              <div
                className={cn(
                  "flex items-start gap-3 rounded-xl border p-3 transition-colors sm:p-4",
                  item.done ? "border-emerald-500/25 bg-emerald-500/[0.06]" : "border-border bg-background",
                )}
              >
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={item.done}
                  aria-label={item.done ? `${item.title}: hecha` : `Marcar como hecha: ${item.title}`}
                  disabled={readOnly || item.done || saving}
                  onClick={() => onToggle?.(item, true)}
                  className={cn(
                    "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                    item.done ? "border-emerald-500 bg-emerald-500 text-white" : "border-muted-foreground/40 bg-background",
                    !readOnly && !item.done && "hover:border-primary hover:bg-primary/5",
                    readOnly && "cursor-default",
                  )}
                >
                  {saving ? <Loader2 className="size-4 animate-spin text-muted-foreground" aria-hidden="true" /> : item.done && <Check className="size-4" strokeWidth={3} aria-hidden="true" />}
                </button>
                <div className="min-w-0 flex-1">
                  <p className={cn("text-[15px] font-medium leading-snug", item.done ? "text-muted-foreground" : "text-foreground")}>
                    <span className="mr-1.5 text-muted-foreground tabular-nums">{index + 1}.</span>
                    {item.title}
                  </p>
                  {item.description && <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{item.description}</p>}
                  {item.done && (
                    <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-emerald-700 dark:text-emerald-300">
                      <Check className="size-3.5" aria-hidden="true" />
                      Hecha{item.doneAt ? ` el ${formatDateTime(item.doneAt)}` : ""}
                      {!readOnly && (
                        <Button type="button" variant="ghost" size="xs" onClick={() => onToggle?.(item, false)} disabled={saving} className="h-6 px-2 text-xs text-muted-foreground">
                          Desmarcar
                        </Button>
                      )}
                    </p>
                  )}
                </div>
                {!readOnly && !item.done && (
                  <Button type="button" variant="outline" size="sm" onClick={() => onToggle?.(item, true)} disabled={saving} className="hidden shrink-0 sm:inline-flex">
                    <Check className="size-4" aria-hidden="true" />
                    Ya lo hice
                  </Button>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      {allDone && (
        <p className="mt-3 flex items-center gap-2 text-sm font-medium text-emerald-700 dark:text-emerald-300">
          <PartyPopper className="size-4" aria-hidden="true" />
          ¡Todo listo esta semana!
        </p>
      )}
    </section>
  );
}
