"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ApiError } from "@/lib/api/client";
import { setWeeklyReportAccess } from "../api/weekly-reports.api";
import { weeklyReportKeys } from "../lib/query-keys";
import type { WeeklyReportAccess } from "../types/weekly-reports.types";

interface SetWeeklyReportAccessVariables {
  posConfigIds: number[];
  enabled: boolean;
}

/** Muestra u oculta el Informe semanal en una tienda o en varias de una vez. */
export function useSetWeeklyReportAccess() {
  const queryClient = useQueryClient();
  return useMutation<WeeklyReportAccess, ApiError, SetWeeklyReportAccessVariables>({
    mutationFn: ({ posConfigIds, enabled }) => setWeeklyReportAccess(posConfigIds, enabled),
    onSuccess: (access) => queryClient.setQueryData(weeklyReportKeys.access, access),
  });
}
