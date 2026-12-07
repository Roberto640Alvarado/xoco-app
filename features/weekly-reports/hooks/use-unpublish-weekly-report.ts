"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { isAllStores } from "../lib/all-stores";
import { weeklyReportKeys } from "../lib/query-keys";
import type { WeeklyReportBoard } from "../types/weekly-reports.types";
import { unpublishWeeklyReport } from "../api/weekly-reports.api";
import { useUpdateBoardCache } from "./use-update-board-cache";

/** Retira la publicación: la tienda deja de ver el informe (el borrador queda). */
export function useUnpublishWeeklyReport() {
  const updateCache = useUpdateBoardCache();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => unpublishWeeklyReport(id),
    onSuccess: (board: WeeklyReportBoard) => {
      updateCache(board);
      // "Todas las tiendas" cambia el informe de cada tienda: se recargan sus estados y borradores.
      if (isAllStores(board.posConfigId)) {
        void queryClient.invalidateQueries({ queryKey: weeklyReportKeys.week(board.weekEnd) });
        void queryClient.invalidateQueries({ queryKey: [...weeklyReportKeys.all, "board"] });
      }
    },
  });
}
