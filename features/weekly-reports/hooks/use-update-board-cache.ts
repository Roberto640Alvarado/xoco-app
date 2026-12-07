"use client";

import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { WeeklyReportBoard, WeeklyReportSummary } from "../types/weekly-reports.types";
import { weeklyReportKeys } from "../lib/query-keys";

/**
 * Deja en caché lo que respondió el servidor al guardar o publicar: el
 * borrador (versión y estado) y su fila en el selector de tiendas, sin volver
 * a pedir la semana completa.
 */
export function useUpdateBoardCache() {
  const queryClient = useQueryClient();
  return useCallback(
    (board: WeeklyReportBoard) => {
      queryClient.setQueryData(weeklyReportKeys.board(board.posConfigId, board.weekEnd), board);
      queryClient.setQueryData<WeeklyReportSummary[]>(weeklyReportKeys.week(board.weekEnd), (current) =>
        current?.map((item) =>
          item.posConfigId === board.posConfigId
            ? {
                id: board.id,
                posConfigId: board.posConfigId,
                storeName: board.storeName,
                weekStart: board.weekStart,
                weekEnd: board.weekEnd,
                status: board.status,
                version: board.version,
                publishedAt: board.publishedAt,
                updatedAt: board.updatedAt,
                updatedByEmail: board.updatedByEmail,
              }
            : item,
        ),
      );
    },
    [queryClient],
  );
}
