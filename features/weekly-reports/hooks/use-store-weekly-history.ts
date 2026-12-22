"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { fetchStoreWeeklyHistory } from "../api/weekly-reports.api";
import { weeklyReportKeys } from "../lib/query-keys";
import type { WeeklyReportSort } from "../types/weekly-reports.types";

/** Semanas guardadas de una tienda (Semanas anteriores de la Pizarra). */
export function useStoreWeeklyHistory(posConfigId: number | null, page: number, limit: number, sort: WeeklyReportSort) {
  return useQuery({
    queryKey: weeklyReportKeys.history(posConfigId ?? 0, page, limit, sort),
    queryFn: () => fetchStoreWeeklyHistory({ posConfigId: posConfigId as number, page, limit, sort }),
    enabled: posConfigId !== null,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
}
