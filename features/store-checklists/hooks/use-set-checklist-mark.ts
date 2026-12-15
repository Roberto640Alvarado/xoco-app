"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { setChecklistMark } from "../api/store-checklists.api";
import { checklistKeys } from "../lib/query-keys";
import type { ChecklistDay, ChecklistDayLevel, SetChecklistMarkPayload } from "../types/store-checklists.types";

/** Recalcula hecho/no de un bloque y de su nivel tras cambiar una marca. */
function recount(levels: ChecklistDayLevel[]): ChecklistDayLevel[] {
  return levels.map((level) => {
    const blocks = level.blocks.map((block) => ({
      ...block,
      done: block.items.filter((item) => item.mark?.status === "HECHO").length,
      no: block.items.filter((item) => item.mark?.status === "NO").length,
    }));
    return { ...level, blocks, done: blocks.reduce((sum, block) => sum + block.done, 0), no: blocks.reduce((sum, block) => sum + block.no, 0) };
  });
}

/**
 * La tienda marca o desmarca una actividad de hoy. Se ve al instante
 * (optimista) y, si la API falla, vuelve a como estaba.
 */
export function useSetChecklistMark() {
  const queryClient = useQueryClient();
  const key = checklistKeys.day(null, null);
  return useMutation({
    mutationFn: (payload: SetChecklistMarkPayload) => setChecklistMark(payload),
    onMutate: async (payload) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<ChecklistDay>(key);
      if (previous) {
        const levels = previous.levels.map((level) => ({
          ...level,
          blocks: level.blocks.map((block) =>
            block.key !== payload.blockKey
              ? block
              : {
                  ...block,
                  items: block.items.map((item) =>
                    item.id !== payload.itemId
                      ? item
                      : {
                          ...item,
                          mark: payload.status
                            ? { status: payload.status, note: payload.status === "NO" ? (payload.note ?? null) : null, byEmail: item.mark?.byEmail ?? "", byName: item.mark?.byName ?? null, at: new Date().toISOString() }
                            : null,
                        },
                  ),
                },
          ),
        }));
        queryClient.setQueryData<ChecklistDay>(key, { ...previous, levels: recount(levels) });
      }
      return { previous };
    },
    onError: (_error, _payload, context) => {
      if (context?.previous) queryClient.setQueryData(key, context.previous);
    },
    onSuccess: (day) => {
      queryClient.setQueryData(key, day);
    },
  });
}
