"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { fetchMyWeeklyReports } from "../api/weekly-reports.api";
import { weeklyReportKeys } from "../lib/query-keys";

/** Informes publicados para la tienda del Vendedor (la más reciente primero). */
export function useMyWeeklyReports(page: number, limit: number) {
  return useQuery({
    queryKey: weeklyReportKeys.mineList(page, limit),
    queryFn: () => fetchMyWeeklyReports({ page, limit, sort: "recent" }),
    placeholderData: keepPreviousData,
    refetchOnWindowFocus: true,
  });
}
