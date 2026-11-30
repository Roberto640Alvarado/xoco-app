import { apiClient, apiGet, apiPost } from "@/lib/api/client";
import type { ApiKey, CreateApiKeyPayload, CreatedApiKey } from "../types/api-keys.types";

export function fetchApiKeys() {
  return apiGet<ApiKey[]>("/api-keys");
}

export function createApiKey(payload: CreateApiKeyPayload) {
  return apiPost<CreatedApiKey>("/api-keys", payload);
}

// No hay helper apiDelete en lib/api/client.ts: se usa apiClient directo.
export function revokeApiKey(id: string) {
  return apiClient.delete<ApiKey>(`/api-keys/${id}`).then((res) => res.data);
}
