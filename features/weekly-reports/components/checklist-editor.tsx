"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { BellRing, CheckCircle2, CircleDashed, ListPlus, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { CHECKLIST_DESCRIPTION_MAX, CHECKLIST_MAX_ITEMS, CHECKLIST_TITLE_MAX, newChecklistItem } from "../lib/checklist";
import type { ChecklistCheck, ChecklistItem } from "../types/weekly-reports.types";

interface ChecklistEditorProps {
  /** Tareas guardadas al abrir la Pizarra. Después la lista se maneja aquí. */
  initialValue: ChecklistItem[];
  /** Cada cambio (para el autoguardado). */
  onChange: (next: ChecklistItem[]) => void;
  /** Lo que la tienda ya marcó (solo hay cuando el informe está publicado). */
  checks?: ChecklistCheck[];
  /** El informe ya se publicó: se muestra el avance de cada tarea. */
  published: boolean;
  /** "Todas las tiendas": el avance se ve en cada tienda, no aquí. */
  forAll?: boolean;
}

const SUGGESTIONS = ["Cambiar la vitrina con la decoración de temporada", "Hacer conteo de inventario de bombones", "Limpiar y ordenar la bodega"];

/**
 * Paso "Tareas para la tienda" de la Pizarra: Admin/Finanzas escriben cada
 * tarea (título + detalle). Al publicar, la tienda las ve en su Informe
 * semanal y las marca; aquí se ve cuáles ya cumplió, cuándo y quién.
 *
 * La lista vive aquí (no en la Pizarra) para que escribir solo vuelva a
 * dibujar el checklist y no los números, el editor ni Xoco IA.
 */
export function ChecklistEditor({ initialValue, onChange, checks = [], published, forAll }: ChecklistEditorProps) {
  const reduce = useReducedMotion();
  const [value, setValue] = useState<ChecklistItem[]>(initialValue);
  // Siempre la última versión: cada tecla parte de aquí y no de un render anterior.
  const latest = useRef<ChecklistItem[]>(initialValue);
  // Tarea que se va a quitar (se confirma antes).
  const [toRemove, setToRemove] = useState<{ item: ChecklistItem; index: number; done: boolean } | null>(null);

  function change(update: (current: ChecklistItem[]) => ChecklistItem[]) {
    const next = update(latest.current);
    latest.current = next;
    setValue(next);
    onChange(next);
  }
  const checkById = new Map(checks.map((check) => [check.itemId, check]));
  const titled = value.filter((item) => item.title.trim());
  const doneCount = titled.filter((item) => checkById.has(item.id)).length;
  const showProgress = published && !forAll && titled.length > 0;
  const full = value.length >= CHECKLIST_MAX_ITEMS;

  function update(id: string, patch: Partial<ChecklistItem>) {
    change((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  }

  function add(title = "") {
    if (full) return;
    const item = newChecklistItem(title);
    change((current) => (current.length >= CHECKLIST_MAX_ITEMS ? current : [...current, item]));
    // Foco en el título nuevo para escribir de una vez.
    requestAnimationFrame(() => document.getElementById(`checklist-title-${item.id}`)?.focus());
  }

  return (
    <div className="flex flex-col gap-3">
      {showProgress && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl bg-muted/50 px-3 py-2.5">
          <span className="text-sm font-semibold tabular-nums text-foreground">
            {doneCount} de {titled.length} <span className="font-normal text-muted-foreground">cumplidas</span>
          </span>
          <span className="h-2 min-w-24 flex-1 overflow-hidden rounded-full bg-background" aria-hidden="true">
            <span className={cn("block h-full rounded-full transition-[width] duration-500", doneCount === titled.length ? "bg-emerald-500" : "bg-primary")} style={{ width: `${Math.round((doneCount / titled.length) * 100)}%` }} />
          </span>
        </div>
      )}

      {value.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border px-4 py-6 text-center">
          <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
            <ListPlus className="size-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-medium text-foreground">Sin tareas esta semana</p>
            <p className="text-sm text-muted-foreground">Agrega lo que la tienda debe hacer. La tienda las marca y te llega el aviso.</p>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {SUGGESTIONS.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => add(suggestion)}
                className="rounded-full border border-border bg-background px-3 py-1 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                + {suggestion}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <ol className="flex flex-col gap-2">
          <AnimatePresence initial={false}>
            {value.map((item, index) => {
              const check = checkById.get(item.id);
              const titleId = `checklist-title-${item.id}`;
              return (
                <motion.li
                  key={item.id}
                  initial={reduce ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0, marginTop: 0 }}
                  transition={{ duration: 0.2, ease: "easeInOut" }}
                  className={cn("rounded-xl border p-3", check ? "border-emerald-500/30 bg-emerald-500/[0.05]" : "border-border bg-background")}
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={cn(
                        "mt-1.5 flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums",
                        check ? "bg-emerald-500 text-white" : "bg-muted text-muted-foreground",
                      )}
                      aria-hidden="true"
                    >
                      {check ? <CheckCircle2 className="size-4" /> : index + 1}
                    </span>
                    <div className="flex min-w-0 flex-1 flex-col gap-2">
                      <label htmlFor={titleId} className="sr-only">
                        Tarea {index + 1}
                      </label>
                      <Input
                        id={titleId}
                        value={item.title}
                        maxLength={CHECKLIST_TITLE_MAX}
                        placeholder="¿Qué debe hacer la tienda?"
                        onChange={(event) => update(item.id, { title: event.target.value })}
                        className="h-9 font-medium"
                      />
                      <Textarea
                        aria-label={`Detalle de la tarea ${index + 1}`}
                        value={item.description}
                        maxLength={CHECKLIST_DESCRIPTION_MAX}
                        placeholder="Detalle (opcional): cómo, con qué o para cuándo."
                        rows={2}
                        onChange={(event) => update(item.id, { description: event.target.value })}
                        className="min-h-14 resize-y text-sm"
                      />
                      {published && !forAll && item.title.trim() && (
                        <p className={cn("flex items-center gap-1.5 text-xs", check ? "text-emerald-700 dark:text-emerald-300" : "text-muted-foreground")}>
                          {check ? <CheckCircle2 className="size-3.5" aria-hidden="true" /> : <CircleDashed className="size-3.5" aria-hidden="true" />}
                          {check ? `Cumplida el ${formatDateTime(check.doneAt)} · ${check.doneByEmail}` : "Pendiente en la tienda"}
                        </p>
                      )}
                    </div>
                    <Button type="button" variant="ghost" size="icon-sm" onClick={() => setToRemove({ item, index, done: Boolean(check) })} aria-label={`Quitar la tarea ${index + 1}`} className="text-muted-foreground hover:text-destructive">
                      <Trash2 className="size-4" aria-hidden="true" />
                    </Button>
                  </div>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ol>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        {value.length > 0 && (
          <Button type="button" variant="outline" size="sm" onClick={() => add()} disabled={full}>
            <Plus className="size-4" aria-hidden="true" />
            Agregar tarea
          </Button>
        )}
        <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <BellRing className="size-3.5" aria-hidden="true" />
          {full ? `Máximo ${CHECKLIST_MAX_ITEMS} tareas por semana.` : "Cuando la tienda marque una, te llega a la campana con el detalle."}
        </p>
      </div>

      <ConfirmDialog
        open={toRemove !== null}
        onOpenChange={(open) => !open && setToRemove(null)}
        title="¿Quitar esta tarea?"
        description={
          toRemove
            ? `"${toRemove.item.title.trim() || `Tarea ${toRemove.index + 1}`}" sale del checklist.${toRemove.done ? " La tienda ya la había marcado como cumplida." : ""}${published ? " La tienda deja de verla cuando publiques los cambios." : ""}`
            : ""
        }
        confirmLabel="Quitar tarea"
        variant="destructive"
        onConfirm={() => {
          if (!toRemove) return;
          const id = toRemove.item.id;
          change((current) => current.filter((other) => other.id !== id));
          setToRemove(null);
        }}
      />
    </div>
  );
}
