"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { deleteChecklistBlock, getChecklistTemplates, saveChecklistBlock } from "../api/store-checklists.api";
import { checklistKeys } from "../lib/query-keys";
import type { SaveChecklistBlockPayload } from "../types/store-checklists.types";

export function useChecklistTemplates() {
  return useQuery({ queryKey: checklistKeys.templates, queryFn: getChecklistTemplates });
}

/** Guardar o quitar un bloque refresca la plantilla y las hojas (cambian las actividades). */
export function useSaveChecklistBlock() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ key, payload }: { key: string; payload: SaveChecklistBlockPayload }) => saveChecklistBlock(key, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: checklistKeys.all }),
  });
}

export function useDeleteChecklistBlock() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (key: string) => deleteChecklistBlock(key),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: checklistKeys.all }),
  });
}
