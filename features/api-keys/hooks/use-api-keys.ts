"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchApiKeys } from "../api/api-keys.api";

export const API_KEYS_QUERY_KEY = ["api-keys"] as const;

export function useApiKeys() {
  return useQuery({ queryKey: API_KEYS_QUERY_KEY, queryFn: fetchApiKeys });
}
