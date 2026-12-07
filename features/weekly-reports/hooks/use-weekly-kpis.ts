"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchWeeklyKpis } from "../api/weekly-reports.api";
import { weeklyReportKeys } from "../lib/query-keys";

/** KPIs en vivo de la tienda en la semana (encabezado de la Pizarra). */
export function useWeeklyKpis(posConfigId: number | null, weekEnd: string) {
  return useQuery({
    queryKey: weeklyReportKeys.kpis(posConfigId ?? -1, weekEnd),
    queryFn: () => fetchWeeklyKpis(posConfigId as number, weekEnd),
    enabled: posConfigId !== null,
    staleTime: 5 * 60_000,
  });
}
