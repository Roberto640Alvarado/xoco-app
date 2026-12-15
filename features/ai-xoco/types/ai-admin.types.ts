import type { AiProviderKey } from "./ai-chat.types";

export type AiKeyStatus = "OK" | "SIN_CREDITO" | "INVALIDA" | "ERROR";

export interface AiKeyInfo {
  provider: AiProviderKey;
  label: string;
  model: string;
  source: "panel" | "servidor" | null;
  last4: string | null;
  status: AiKeyStatus | null;
  statusMessage: string | null;
  checkedAt: string | null;
  updatedByEmail: string | null;
  updatedAt: string | null;
}

export interface AiKeyCheckResult {
  check: { status: AiKeyStatus; message: string };
  keys: AiKeyInfo[];
}

export interface AiUsageItem {
  id: string;
  createdAt: string;
  provider: AiProviderKey;
  model: string;
  userId: string;
  userEmail: string;
  userName: string | null;
  inputTokens: number;
  outputTokens: number;
  costUsd: number;
  steps: number;
  toolCalls: number;
  status: "OK" | "ERROR" | "DETENIDA";
  errorMessage: string | null;
  durationMs: number;
}

export interface AiUsageReset {
  provider: AiProviderKey;
  /** Desde aquí cuenta el Gasto de ese proveedor (lo anterior no se suma). */
  resetAt: string;
  resetByEmail: string;
}

/** "actual": desde el último cambio de llave con reinicio; "todo": también lo de llaves anteriores. */
export type AiUsageScope = "actual" | "todo";

/** Lo gastado con una llave, desde que se guardó hasta que se cambió (to null = la que está en uso). */
export interface AiKeyPeriod {
  provider: AiProviderKey;
  /** null = la llave del servidor, o llaves anteriores que no quedaron registradas (from null). */
  last4: string | null;
  from: string | null;
  to: string | null;
  current: boolean;
  savedByEmail: string | null;
  costUsd: number;
  queries: number;
}

export interface AiUsageResponse {
  dateFrom: string;
  dateTo: string;
  /** Puede faltar si la API es anterior. */
  scope?: AiUsageScope;
  resets: AiUsageReset[];
  /** Gasto por llave, de todo el tiempo. Puede faltar si la API es anterior. */
  keyPeriods?: AiKeyPeriod[];
  totals: { costUsd: number; queries: number; inputTokens: number; outputTokens: number; errors: number; averageCostUsd: number };
  byDay: { date: string; costUsd: number; queries: number; claude: number; openai: number }[];
  byProvider: { provider: AiProviderKey; model: string; costUsd: number; queries: number; inputTokens: number; outputTokens: number }[];
  byUser: { userId: string; userEmail: string; userName: string | null; costUsd: number; queries: number }[];
  items: AiUsageItem[];
  page: number;
  limit: number;
  total: number;
}

export interface AiUsageFilters {
  dateFrom: string;
  dateTo: string;
  provider?: AiProviderKey;
  userId?: string;
  alcance?: AiUsageScope;
  page: number;
  limit: number;
}
