// Llaves de React Query de las listas de chequeo (un solo lugar para invalidar).
export const checklistKeys = {
  all: ["store-checklists"] as const,
  day: (posConfigId: number | null, date: string | null) => ["store-checklists", "day", posConfigId, date] as const,
  week: (date: string | null) => ["store-checklists", "week", date] as const,
  templates: ["store-checklists", "templates"] as const,
};
