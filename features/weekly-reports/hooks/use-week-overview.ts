"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchWeekOverview } from "../api/weekly-reports.api";
import { weeklyReportKeys } from "../lib/query-keys";

/** Estado del informe de cada tienda en la semana (selector de tienda de la Pizarra). */
export function useWeekOverview(weekEnd: string) {
  return useQuery({
    queryKey: weeklyReportKeys.week(weekEnd),
    queryFn: () => fetchWeekOverview(weekEnd),
    staleTime: 30_000,
  });
}
