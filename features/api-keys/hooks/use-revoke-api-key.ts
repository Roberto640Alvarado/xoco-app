"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ApiError } from "@/lib/api/client";
import { revokeApiKey } from "../api/api-keys.api";
import type { ApiKey } from "../types/api-keys.types";
import { API_KEYS_QUERY_KEY } from "./use-api-keys";

export function useRevokeApiKey() {
  const queryClient = useQueryClient();

  return useMutation<ApiKey, ApiError, string>({
    mutationFn: revokeApiKey,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: API_KEYS_QUERY_KEY });
    },
  });
}
