"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { isAllStores } from "../lib/all-stores";
import { weeklyReportKeys } from "../lib/query-keys";
import type { WeeklyReportBoard } from "../types/weekly-reports.types";
import { publishWeeklyReport } from "../api/weekly-reports.api";
import { useUpdateBoardCache } from "./use-update-board-cache";

/** Publica el borrador a la tienda (congela los KPIs de la semana). */
export function usePublishWeeklyReport() {
  const updateCache = useUpdateBoardCache();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, version }: { id: string; version: number }) => publishWeeklyReport(id, version),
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
