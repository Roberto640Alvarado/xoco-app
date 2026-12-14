"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { setMyChecklistItem } from "../api/weekly-reports.api";
import { weeklyReportKeys } from "../lib/query-keys";
import type { PublishedWeeklyReport } from "../types/weekly-reports.types";

interface ToggleVariables {
  reportId: string;
  itemId: string;
  done: boolean;
}

/**
 * La tienda marca o desmarca una tarea del checklist. Se ve al instante
 * (optimista) y, si la API falla, vuelve a como estaba. Al marcar, la API
 * avisa a Admin y Finanzas en su campana.
 */
export function useToggleMyChecklistItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ reportId, itemId, done }: ToggleVariables) => setMyChecklistItem(reportId, itemId, done),
    onMutate: async ({ reportId, itemId, done }) => {
      const key = weeklyReportKeys.mine(reportId);
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<PublishedWeeklyReport>(key);
      if (previous?.checklist) {
        queryClient.setQueryData<PublishedWeeklyReport>(key, {
          ...previous,
          checklist: previous.checklist.map((item) =>
            item.id === itemId ? { ...item, done, doneAt: done ? new Date().toISOString() : null, doneByEmail: done ? item.doneByEmail : null } : item,
          ),
        });
      }
      return { previous, key };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) queryClient.setQueryData(context.key, context.previous);
    },
    onSuccess: (report) => {
      queryClient.setQueryData(weeklyReportKeys.mine(report.id), report);
    },
  });
}
