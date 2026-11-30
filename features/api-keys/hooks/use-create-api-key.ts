"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ApiError } from "@/lib/api/client";
import { createApiKey } from "../api/api-keys.api";
import type { CreateApiKeyPayload, CreatedApiKey } from "../types/api-keys.types";
import { API_KEYS_QUERY_KEY } from "./use-api-keys";

export function useCreateApiKey() {
  const queryClient = useQueryClient();

  return useMutation<CreatedApiKey, ApiError, CreateApiKeyPayload>({
    mutationFn: createApiKey,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: API_KEYS_QUERY_KEY });
    },
  });
}
