"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchMyWeeklyReport } from "../api/weekly-reports.api";
import { weeklyReportKeys } from "../lib/query-keys";

/** Un informe publicado de la tienda del Vendedor. */
export function useMyWeeklyReport(id: string | null) {
  return useQuery({
    queryKey: weeklyReportKeys.mine(id ?? ""),
    queryFn: () => fetchMyWeeklyReport(id as string),
    enabled: id !== null,
    retry: false,
  });
}
