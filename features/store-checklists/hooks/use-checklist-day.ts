"use client";

import { useQuery } from "@tanstack/react-query";
import { getChecklistDay } from "../api/store-checklists.api";
import { checklistKeys } from "../lib/query-keys";

/**
 * Hoja de un día. Hoy se refresca cada minuto para que el estado de cada
 * bloque ("Ahora", "Próximo") cambie solo con la hora. `enabled` en false
 * cuando Admin/Finanzas todavía no eligen tienda.
 */
export function useChecklistDay(params: { posConfigId?: number | null; date?: string | null }, enabled = true) {
  const posConfigId = params.posConfigId ?? null;
  const date = params.date ?? null;
  return useQuery({
    queryKey: checklistKeys.day(posConfigId, date),
    queryFn: () => getChecklistDay({ posConfigId: posConfigId ?? undefined, date: date ?? undefined }),
    enabled,
    refetchInterval: (query) => (query.state.data?.isToday ? 60_000 : false),
  });
}
