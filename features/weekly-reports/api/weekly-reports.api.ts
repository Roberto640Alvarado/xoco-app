import { apiGet, apiPost, apiPut } from "@/lib/api/client";
import type {
  Paginated,
  PublishedWeeklyReport,
  PublishedWeeklyReportItem,
  SaveWeeklyReportPayload,
  WeeklyReportBoard,
  WeeklyReportKpis,
  WeeklyReportSort,
  WeeklyReportAccess,
  WeeklyReportSummary,
  WeeklyReportHistoryItem,
} from "../types/weekly-reports.types";

const BOARD = "/weekly-reports/board";
const MINE = "/weekly-reports/mine";
const ACCESS = "/weekly-reports/access";

// ---------- Qué tiendas ven el informe (Administración) ----------

export function fetchWeeklyReportAccess() {
  return apiGet<WeeklyReportAccess>(ACCESS);
}

/** Muestra u oculta el informe en una o varias tiendas (solo Super admin). */
export function setWeeklyReportAccess(posConfigIds: number[], enabled: boolean) {
  return apiPut<WeeklyReportAccess>(ACCESS, { posConfigIds, enabled });
}

// ---------- Pizarra (Super admin / Finanzas) ----------

export function fetchWeeklyBoard(posConfigId: number, weekEnd: string) {
  return apiGet<WeeklyReportBoard>(BOARD, { params: { posConfigId, weekEnd } });
}

export function saveWeeklyBoard(payload: SaveWeeklyReportPayload) {
  return apiPut<WeeklyReportBoard>(BOARD, payload);
}

export function fetchWeekOverview(weekEnd: string) {
  return apiGet<WeeklyReportSummary[]>(`${BOARD}/week`, { params: { weekEnd } });
}

/** Semanas guardadas de una tienda, con su avance de tareas (Semanas anteriores). */
export function fetchStoreWeeklyHistory(params: { posConfigId: number; page: number; limit: number; sort: WeeklyReportSort }) {
  return apiGet<Paginated<WeeklyReportHistoryItem>>(`${BOARD}/history`, { params });
}

export function fetchWeeklyKpis(posConfigId: number, weekEnd: string) {
  return apiGet<WeeklyReportKpis>(`${BOARD}/kpis`, { params: { posConfigId, weekEnd } });
}

export function publishWeeklyReport(id: string, version: number) {
  return apiPost<WeeklyReportBoard>(`${BOARD}/${id}/publish`, { version });
}

export function unpublishWeeklyReport(id: string) {
  return apiPost<WeeklyReportBoard>(`${BOARD}/${id}/unpublish`);
}

// ---------- Informe semanal (Vendedor) ----------

export function fetchMyWeeklyReports(params: { page: number; limit: number; sort?: WeeklyReportSort }) {
  return apiGet<Paginated<PublishedWeeklyReportItem>>(MINE, { params });
}

export function fetchMyWeeklyReport(id: string) {
  return apiGet<PublishedWeeklyReport>(`${MINE}/${id}`);
}

/** La tienda marca (done) o desmarca una tarea del checklist; devuelve el informe actualizado. */
export function setMyChecklistItem(reportId: string, itemId: string, done: boolean) {
  return apiPut<PublishedWeeklyReport>(`${MINE}/${reportId}/checklist/${encodeURIComponent(itemId)}`, { done });
}
