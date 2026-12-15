"use client";

import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
} from "@dnd-kit/core";
import { restrictToParentElement, restrictToVerticalAxis } from "@dnd-kit/modifiers";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import { cn } from "cn";

/** Lo que recibe cada fila para pintar su manija y su estado al arrastrar. */
export interface SortableRenderProps {
  /** Props para el botón/manija con el que se arrastra (mouse, touch o teclado). */
  handleProps: HTMLAttributes<HTMLButtonElement>;
  isDragging: boolean;
}

interface SortableListProps<T> {
  items: T[];
  getId: (item: T) => string;
  /** Nombre corto de cada fila para lectores de pantalla (ej. el texto de la actividad). */
  getLabel: (item: T, index: number) => string;
  onReorder: (items: T[]) => void;
  renderItem: (item: T, index: number, sortable: SortableRenderProps) => ReactNode;
  className?: string;
}

function SortableRow({ id, children }: { id: string; children: (sortable: SortableRenderProps) => ReactNode }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id });
  const style: CSSProperties = { transform: CSS.Translate.toString(transform), transition };
  return (
    <li ref={setNodeRef} style={style} className={cn("relative", isDragging && "z-10")}>
      {children({ handleProps: { ...attributes, ...listeners, ref: setActivatorNodeRef } as HTMLAttributes<HTMLButtonElement>, isDragging })}
    </li>
  );
}

/**
 * Lista que se reordena arrastrando (con @dnd-kit, el patrón "sortable" que se
 * usa con shadcn/ui): mouse, touch y teclado (Espacio para tomar, flechas para
 * mover, Espacio para soltar). Cada fila pinta su propia manija con
 * `SortableHandle` y los `handleProps` que recibe.
 */
export function SortableList<T>({ items, getId, getLabel, onReorder, renderItem, className }: SortableListProps<T>) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const ids = items.map(getId);
  const labelOf = (id: string | number) => {
    const index = ids.indexOf(String(id));
    return index >= 0 ? `"${getLabel(items[index], index)}"` : "el elemento";
  };
  const position = (id: string | number | undefined) => (id === undefined ? 0 : ids.indexOf(String(id)) + 1);

  const announcements: Announcements = {
    onDragStart: ({ active }) => `Tomaste ${labelOf(active.id)}. Usa las flechas para moverlo y Espacio para soltarlo.`,
    onDragOver: ({ active, over }) => (over ? `${labelOf(active.id)} va en la posición ${position(over.id)} de ${ids.length}.` : undefined),
    onDragEnd: ({ active, over }) => (over ? `Soltaste ${labelOf(active.id)} en la posición ${position(over.id)} de ${ids.length}.` : `Soltaste ${labelOf(active.id)}.`),
    onDragCancel: ({ active }) => `Cancelado. ${labelOf(active.id)} se quedó en su lugar.`,
  };

  function handleDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return;
    const from = ids.indexOf(String(active.id));
    const to = ids.indexOf(String(over.id));
    if (from < 0 || to < 0) return;
    onReorder(arrayMove(items, from, to));
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      modifiers={[restrictToVerticalAxis, restrictToParentElement]}
      onDragEnd={handleDragEnd}
      accessibility={{
        announcements,
        screenReaderInstructions: { draggable: "Para mover, presiona Espacio, usa las flechas arriba y abajo y presiona Espacio para soltar. Escape cancela." },
      }}
    >
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        <ol className={cn("flex flex-col gap-2", className)}>
          {items.map((item, index) => (
            <SortableRow key={ids[index]} id={ids[index]}>
              {(sortable) => renderItem(item, index, sortable)}
            </SortableRow>
          ))}
        </ol>
      </SortableContext>
    </DndContext>
  );
}

/** Manija para arrastrar (⋮⋮). Recibe los `handleProps` de `SortableList`. */
export function SortableHandle({ label, className, ...props }: HTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      className={cn(
        "flex size-8 shrink-0 cursor-grab touch-none items-center justify-center rounded-md text-muted-foreground/70 transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing",
        className,
      )}
      {...props}
    >
      <GripVertical className="size-4" aria-hidden="true" />
    </button>
  );
}
