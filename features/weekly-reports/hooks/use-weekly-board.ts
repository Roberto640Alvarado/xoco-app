"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchWeeklyBoard } from "../api/weekly-reports.api";
import { weeklyReportKeys } from "../lib/query-keys";

/** Borrador del informe de una tienda y semana (Pizarra). */
export function useWeeklyBoard(posConfigId: number | null, weekEnd: string) {
  return useQuery({
    queryKey: weeklyReportKeys.board(posConfigId ?? -1, weekEnd),
    queryFn: () => fetchWeeklyBoard(posConfigId as number, weekEnd),
    enabled: posConfigId !== null,
    // El editor no se recarga solo: un refetch en segundo plano pisaría lo
    // que el admin está escribiendo. Se recarga a propósito (conflicto).
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  });
}
