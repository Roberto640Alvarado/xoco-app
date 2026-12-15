import { apiClient, apiGet, apiPut } from "@/lib/api/client";
import type { ChecklistBlockTemplate, ChecklistDay, ChecklistWeek, SaveChecklistBlockPayload, SetChecklistMarkPayload } from "../types/store-checklists.types";

const BASE = "/store-checklists";

/** Hoja de un día. La tienda siempre recibe la suya (posConfigId se ignora). */
export function getChecklistDay(params: { posConfigId?: number; date?: string }) {
  return apiGet<ChecklistDay>(`${BASE}/day`, { params });
}

/** La tienda marca una actividad de hoy (o la desmarca con status null). */
export function setChecklistMark(payload: SetChecklistMarkPayload) {
  return apiPut<ChecklistDay>(`${BASE}/day/marks`, payload);
}

export function getChecklistWeek(date?: string) {
  return apiGet<ChecklistWeek>(`${BASE}/week`, { params: date ? { date } : undefined });
}

export function getChecklistTemplates() {
  return apiGet<ChecklistBlockTemplate[]>(`${BASE}/templates`);
}

export function saveChecklistBlock(key: string, payload: SaveChecklistBlockPayload) {
  return apiPut<ChecklistBlockTemplate>(`${BASE}/templates/${encodeURIComponent(key)}`, payload);
}

export async function deleteChecklistBlock(key: string): Promise<void> {
  await apiClient.delete(`${BASE}/templates/${encodeURIComponent(key)}`);
}
