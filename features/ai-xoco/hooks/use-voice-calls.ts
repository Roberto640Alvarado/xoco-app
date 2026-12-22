"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { deleteVoiceCall, fetchVoiceCall, fetchVoiceCalls } from "../api/ai-voice.api";

const KEYS = {
  list: (search: string) => ["ai-voice", "calls", search] as const,
  detail: (id: string) => ["ai-voice", "call", id] as const,
};

/** Historial de llamadas del usuario conectado (la API solo devuelve las suyas). */
export function useVoiceCalls(search: string) {
  return useQuery({ queryKey: KEYS.list(search), queryFn: () => fetchVoiceCalls(search || undefined), placeholderData: keepPreviousData });
}

export function useVoiceCallDetail(id: string | null) {
  return useQuery({ queryKey: KEYS.detail(id ?? ""), queryFn: () => fetchVoiceCall(id as string), enabled: Boolean(id) });
}

export function useDeleteVoiceCall() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteVoiceCall,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["ai-voice"] }),
  });
}

/** Después de una llamada: refresca el historial (la API ya la guardó). */
export function useRefreshVoiceCalls() {
  const queryClient = useQueryClient();
  return () => void queryClient.invalidateQueries({ queryKey: ["ai-voice", "calls"] });
}
