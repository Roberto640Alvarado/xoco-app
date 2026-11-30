export type ApiKeyStatus = "ACTIVA" | "VENCIDA" | "REVOCADA";

// Mismo shape que ApiKeyDoc de la API: nunca trae la llave completa.
export interface ApiKey {
  id: string;
  name: string;
  maskedKey: string;
  status: ApiKeyStatus;
  createdByEmail: string;
  createdAt: string;
  expiresAt: string | null;
  lastUsedAt: string | null;
  revokedAt: string | null;
  revokedByEmail: string | null;
}

// Respuesta de POST /api-keys: la única vez que llega la llave completa.
export interface CreatedApiKey extends ApiKey {
  apiKey: string;
}

export interface CreateApiKeyPayload {
  name: string;
  durationDays?: number;
}
