import type { ChecklistItem, PublishedChecklistItem } from "../types/weekly-reports.types";

/** Mismos límites que la API (report-checklist.util.ts / ChecklistItemDto). */
export const CHECKLIST_MAX_ITEMS = 15;
export const CHECKLIST_TITLE_MAX = 120;
export const CHECKLIST_DESCRIPTION_MAX = 500;

/** Id corto para una tarea nueva (letras, números, - y _; la API lo valida). */
function newChecklistId(): string {
  const random = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID().replace(/-/g, "") : Math.random().toString(36).slice(2);
  return `t${Date.now().toString(36)}${random.slice(0, 8)}`;
}

export function newChecklistItem(title = ""): ChecklistItem {
  return { id: newChecklistId(), title, description: "" };
}

/** Lo que verá la tienda en la vista previa: solo tareas con título, sin marcar. */
export function previewChecklist(items: readonly ChecklistItem[]): PublishedChecklistItem[] {
  return items
    .filter((item) => item.title.trim())
    .map((item) => ({ ...item, title: item.title.trim(), description: item.description.trim(), done: false, doneAt: null, doneByEmail: null }));
}
