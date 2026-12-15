"use client";

import { useState } from "react";
import { Clock, GripVertical, Loader2, Plus, Save, Timer, Trash2, Undo2 } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { InfoBadge } from "@/design-system/components/info-badge";
import { SortableHandle, SortableList } from "@/design-system/components/sortable-list";
import { useDeleteChecklistBlock, useSaveChecklistBlock } from "../hooks/use-checklist-templates";
import { formatMinutes, formatRange, newChecklistId } from "../lib/checklist-format";
import type { ChecklistActivity, ChecklistBlockTemplate } from "../types/store-checklists.types";

const TITLE_MAX = 160;
const LABEL_MAX = 60;
const MAX_ITEMS = 60;


function sameBlock(a: ChecklistBlockTemplate, b: ChecklistBlockTemplate): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

interface ChecklistBlockEditorProps {
  block: ChecklistBlockTemplate;
  /** Bloque recién agregado que todavía no se guarda. */
  isNew?: boolean;
  onDiscardNew?: () => void;
  onSaved?: () => void;
}

/**
 * Edita un bloque de la plantilla: nombre, horario (opcional; con horario la
 * tienda recibe el aviso en la campana) y sus actividades con minutos. Los
 * cambios se guardan con "Guardar bloque" y aplican desde ese momento.
 */
export function ChecklistBlockEditor({ block, isNew, onDiscardNew, onSaved }: ChecklistBlockEditorProps) {
  const [draft, setDraft] = useState<ChecklistBlockTemplate>(block);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  // Actividad que se va a quitar (se confirma antes).
  const [itemToRemove, setItemToRemove] = useState<{ item: ChecklistActivity; index: number } | null>(null);
  const [saved, setSaved] = useState(false);
  const save = useSaveChecklistBlock();
  const remove = useDeleteChecklistBlock();
  const dirty = isNew || !sameBlock(draft, block);
  const minutes = draft.items.reduce((sum, item) => sum + (item.minutes ?? 0), 0);

  function update(patch: Partial<ChecklistBlockTemplate>) {
    setSaved(false);
    setDraft((current) => ({ ...current, ...patch }));
  }

  function updateItem(id: string, patch: Partial<ChecklistActivity>) {
    setSaved(false);
    setDraft((current) => ({ ...current, items: current.items.map((item) => (item.id === id ? { ...item, ...patch } : item)) }));
  }

  function addItem() {
    const id = newChecklistId("a");
    setSaved(false);
    setDraft((current) => (current.items.length >= MAX_ITEMS ? current : { ...current, items: [...current.items, { id, title: "", minutes: null }] }));
    requestAnimationFrame(() => document.getElementById(`actividad-${id}`)?.focus());
  }

  function handleSave() {
    setError(null);
    const items = draft.items.filter((item) => item.title.trim());
    if (!draft.label.trim()) return setError("El bloque necesita un nombre.");
    if (draft.endTime && !draft.startTime) return setError("Si pones hora de fin, también necesita hora de inicio.");
    if (draft.startTime && draft.endTime && draft.endTime <= draft.startTime) return setError("La hora de fin debe ser después de la de inicio.");
    const { key, ...payload } = { ...draft, label: draft.label.trim(), items: items.map((item) => ({ ...item, title: item.title.trim() })) };
    save.mutate(
      { key, payload },
      {
        onSuccess: (result) => {
          setDraft(result);
          setSaved(true);
          onSaved?.();
        },
        onError: (err) => setError((err as { message?: string }).message ?? "No se pudo guardar el bloque."),
      },
    );
  }

  const range = formatRange(draft.startTime, draft.endTime);

  return (
    <section aria-label={`Bloque ${draft.label || "nuevo"}`} className={cn("rounded-2xl border bg-card p-4 shadow-xs sm:p-5", dirty ? "border-amber-500/40" : "border-border")}>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <label htmlFor={`bloque-nombre-${draft.key}`} className="text-xs font-medium text-muted-foreground">
            Nombre del bloque
          </label>
          <Input id={`bloque-nombre-${draft.key}`} value={draft.label} maxLength={LABEL_MAX} onChange={(event) => update({ label: event.target.value })} className="h-9 font-semibold" placeholder="Ej. Apertura" />
        </div>
        <div className="flex flex-wrap items-end gap-2">
          <div className="flex flex-col gap-1.5">
            <label htmlFor={`bloque-inicio-${draft.key}`} className="text-xs font-medium text-muted-foreground">
              Inicia
            </label>
            <Input id={`bloque-inicio-${draft.key}`} type="time" value={draft.startTime ?? ""} onChange={(event) => update({ startTime: event.target.value || null })} className="h-9 w-32" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor={`bloque-fin-${draft.key}`} className="text-xs font-medium text-muted-foreground">
              Termina
            </label>
            <Input id={`bloque-fin-${draft.key}`} type="time" value={draft.endTime ?? ""} onChange={(event) => update({ endTime: event.target.value || null })} className="h-9 w-32" />
          </div>
          {(draft.startTime || draft.endTime) && (
            <Button type="button" variant="ghost" size="sm" onClick={() => update({ startTime: null, endTime: null })} className="text-muted-foreground">
              Sin horario
            </Button>
          )}
        </div>
      </div>

      <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <Clock className="size-3.5" aria-hidden="true" />
          {range ? `${range} · la tienda recibe un aviso 15 min antes` : "Sin horario: no manda aviso"}
        </span>
        <span>
          {draft.items.length} actividades{minutes > 0 ? ` · ≈ ${formatMinutes(minutes)}` : ""}
        </span>
        {dirty && <InfoBadge tone="warning">Sin guardar</InfoBadge>}
        {saved && !dirty && <InfoBadge tone="success">Guardado</InfoBadge>}
      </p>

      {draft.items.length > 1 && (
        <p className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
          <GripVertical className="size-3.5" aria-hidden="true" />
          Arrastra desde los puntos para cambiar el orden.
        </p>
      )}
      <SortableList
        className="mt-2"
        items={draft.items}
        getId={(item) => item.id}
        getLabel={(item, index) => item.title.trim() || `Actividad ${index + 1}`}
        onReorder={(items) => {
          setSaved(false);
          setDraft((current) => ({ ...current, items }));
        }}
        renderItem={(item, index, { handleProps, isDragging }) => (
          <div
            className={cn(
              "group flex items-center gap-1.5 rounded-xl border bg-card py-1.5 pl-1 pr-2 transition-[border-color,box-shadow]",
              isDragging ? "border-primary/40 shadow-lg ring-1 ring-primary/15" : "border-border hover:border-foreground/20",
            )}
          >
            <SortableHandle {...handleProps} label={`Mover: ${item.title.trim() || `actividad ${index + 1}`}`} />
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-[11px] font-semibold tabular-nums text-muted-foreground" aria-hidden="true">
              {index + 1}
            </span>
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5 sm:flex-nowrap">
              <Input
                id={`actividad-${item.id}`}
                aria-label={`Actividad ${index + 1}`}
                value={item.title}
                maxLength={TITLE_MAX}
                placeholder="¿Qué se revisa?"
                onChange={(event) => updateItem(item.id, { title: event.target.value })}
                className="h-9 min-w-0 basis-full border-transparent bg-transparent px-2 shadow-none hover:bg-muted/50 focus-visible:bg-background sm:basis-auto sm:flex-1 dark:bg-transparent"
              />
              <div className="ml-auto flex items-center gap-1">
                <label className="flex h-8 cursor-text items-center gap-1 rounded-full border border-border bg-muted/40 pl-2.5 pr-3 text-xs text-muted-foreground focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/30">
                  <Timer className="size-3.5 shrink-0" aria-hidden="true" />
                  <span className="sr-only">Minutos de la actividad {index + 1}</span>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={600}
                    value={item.minutes ?? ""}
                    placeholder="–"
                    onChange={(event) => {
                      const value = Number.parseInt(event.target.value, 10);
                      updateItem(item.id, { minutes: Number.isFinite(value) && value > 0 ? Math.min(value, 600) : null });
                    }}
                    className="w-8 bg-transparent text-right text-sm font-medium tabular-nums text-foreground outline-none [appearance:textfield] placeholder:text-muted-foreground [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                  />
                  min
                </label>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => setItemToRemove({ item, index })}
                  aria-label={`Quitar la actividad ${index + 1}`}
                  className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100"
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          </div>
        )}
      />

      {error && (
        <p role="alert" className="mt-3 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <Button type="button" variant="outline" size="sm" onClick={addItem} disabled={draft.items.length >= MAX_ITEMS}>
          <Plus className="size-4" aria-hidden="true" />
          Agregar actividad
        </Button>
        <div className="flex flex-wrap gap-2">
          {isNew ? (
            <Button type="button" variant="ghost" size="sm" onClick={() => setConfirmDiscard(true)}>
              Descartar
            </Button>
          ) : (
            <>
              <Button type="button" variant="ghost" size="sm" onClick={() => setConfirmDelete(true)} className="text-muted-foreground hover:text-destructive">
                <Trash2 className="size-4" aria-hidden="true" />
                Quitar bloque
              </Button>
              {dirty && (
                <Button type="button" variant="ghost" size="sm" onClick={() => setDraft(block)}>
                  <Undo2 className="size-4" aria-hidden="true" />
                  Deshacer
                </Button>
              )}
            </>
          )}
          <Button type="button" size="sm" onClick={handleSave} disabled={!dirty || save.isPending}>
            {save.isPending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Save className="size-4" aria-hidden="true" />}
            Guardar bloque
          </Button>
        </div>
      </div>

      <ConfirmDialog
        open={itemToRemove !== null}
        onOpenChange={(open) => !open && setItemToRemove(null)}
        title="¿Quitar esta actividad?"
        description={
          itemToRemove
            ? `"${itemToRemove.item.title.trim() || `Actividad ${itemToRemove.index + 1}`}" sale del bloque. El cambio aplica a las tiendas cuando guardes el bloque; lo ya marcado en días anteriores se queda en el historial.`
            : ""
        }
        confirmLabel="Quitar actividad"
        variant="destructive"
        onConfirm={() => {
          if (!itemToRemove) return;
          const id = itemToRemove.item.id;
          setSaved(false);
          setDraft((current) => ({ ...current, items: current.items.filter((other) => other.id !== id) }));
          setItemToRemove(null);
        }}
      />

      <ConfirmDialog
        open={confirmDiscard}
        onOpenChange={setConfirmDiscard}
        title="¿Descartar este bloque nuevo?"
        description="Todavía no se guardó: se pierde lo que escribiste en él."
        confirmLabel="Descartar bloque"
        variant="destructive"
        onConfirm={() => {
          setConfirmDiscard(false);
          onDiscardNew?.();
        }}
      />

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title={`¿Quitar el bloque "${block.label}"?`}
        description="Las tiendas dejan de verlo desde hoy. Lo que ya marcaron en días anteriores se queda en el historial."
        confirmLabel="Quitar bloque"
        variant="destructive"
        isLoading={remove.isPending}
        errorMessage={remove.isError ? ((remove.error as { message?: string }).message ?? "No se pudo quitar.") : null}
        onConfirm={() => remove.mutate(block.key, { onSuccess: () => setConfirmDelete(false) })}
      />
    </section>
  );
}
