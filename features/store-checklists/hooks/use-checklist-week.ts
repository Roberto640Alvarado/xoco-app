"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getChecklistWeek } from "../api/store-checklists.api";
import { checklistKeys } from "../lib/query-keys";

/** Cumplimiento de la semana (Admin/Finanzas). Se refresca cada 2 minutos. */
export function useChecklistWeek(date: string | null) {
  return useQuery({
    queryKey: checklistKeys.week(date),
    queryFn: () => getChecklistWeek(date ?? undefined),
    placeholderData: keepPreviousData,
    refetchInterval: 120_000,
  });
}
