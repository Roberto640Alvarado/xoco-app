import type { JSONContent } from "@tiptap/react";
import type { PaginationMeta } from "@/types/api";

// Mismo contrato que xoco-api (src/weekly-reports/doc/*.doc.ts).

export type WeeklyReportStatus = "SIN_EMPEZAR" | "BORRADOR" | "PUBLICADO" | "CAMBIOS_SIN_PUBLICAR";

export type WeeklyReportSort = "recent" | "oldest";

/** Documento del editor (Tiptap en JSON). */
export type ReportDocument = JSONContent & { type: "doc" };

export interface WeeklyReportSummary {
  /** null si todavía no se guardó nada para esa tienda y semana. */
  id: string | null;
  posConfigId: number;
  storeName: string;
  weekStart: string;
  weekEnd: string;
  status: WeeklyReportStatus;
  version: number;
  publishedAt: string | null;
  updatedAt: string | null;
  updatedByEmail: string | null;
}

/** Una semana en "Semanas anteriores": su resumen y cuántas tareas marcó la tienda. */
export interface WeeklyReportHistoryItem extends WeeklyReportSummary {
  /** Tareas publicadas y cuántas cumplió la tienda; null si se publicó sin tareas o no se publicó. */
  tasks: { total: number; done: number } | null;
}

/** Secciones de números que puede llevar el informe (se marcan en la Pizarra). */
export type WeeklyReportSection = "resumen" | "destacados" | "metas" | "venta-diaria" | "clientes-ticket" | "pagos" | "productos";

/** Una tarea del checklist que Admin/Finanzas le dejan a la tienda. */
export interface ChecklistItem {
  /** Lo genera la Pizarra; se mantiene al editar para no perder lo cumplido. */
  id: string;
  title: string;
  description: string;
}

/** Tarea que la tienda ya marcó como cumplida. */
export interface ChecklistCheck {
  itemId: string;
  doneAt: string;
  doneByEmail: string;
}

/** Tarea tal como la ve la tienda, con si ya la cumplió. */
export interface PublishedChecklistItem extends ChecklistItem {
  done: boolean;
  doneAt: string | null;
  doneByEmail: string | null;
}

/** Cómo le fue a cada tienda al publicar o retirar "Todas las tiendas". */
export interface StorePublishResult {
  posConfigId: number;
  storeName: string;
  ok: boolean;
  message?: string;
}

export interface WeeklyReportBoard extends WeeklyReportSummary {
  /** Solo al publicar o retirar "Todas las tiendas". */
  storeResults?: StorePublishResult[];
  content: ReportDocument;
  sections: WeeklyReportSection[];
  /** Checklist del borrador. Puede faltar si la API es anterior. */
  checklist?: ChecklistItem[];
  /** Tareas publicadas que la tienda ya cumplió. */
  checklistChecks?: ChecklistCheck[];
  publishedByEmail: string | null;
}

export interface WeekComparison {
  current: number;
  previous: number;
  /** % de cambio en puntos (21.5 = +21.5%). null si la semana anterior fue 0. */
  changePercent: number | null;
}

export interface WeeklyDailyPoint {
  date: string;
  previousDate: string;
  revenue: number | null;
  orders: number | null;
  previousRevenue: number;
  previousOrders: number;
}

export interface WeeklyTopProduct {
  productId: number;
  productName: string;
  quantity: number;
  revenue: number;
}

/** Un método de pago de la semana (Efectivo, POS BAC, Pedidos YA...). */
export interface WeeklyPaymentMethod {
  name: string;
  isCash: boolean;
  amount: number;
  count: number;
  percent: number;
}

export interface WeeklyPaymentMix {
  cash: number;
  other: number;
  total: number;
  cashPercent: number | null;
  /** De mayor a menor. Los informes publicados antes de este cambio no lo traen. */
  methods?: WeeklyPaymentMethod[];
}

export interface MonthGoal {
  actual: number;
  target: number | null;
  /** Alcance en puntos (85.2 = 85.2%). */
  reachPercent: number | null;
}

export interface WeeklyMonthGoals {
  year: number;
  month: number;
  isCurrentMonth: boolean;
  sales: MonthGoal | null;
  visits: MonthGoal | null;
  averageTicket: MonthGoal | null;
}

export interface WeeklyReportKpis {
  posConfigId: number;
  storeName: string;
  weekStart: string;
  weekEnd: string;
  throughDate: string;
  isWeekClosed: boolean;
  previousWeekStart: string;
  previousThroughDate: string;
  revenue: WeekComparison;
  orders: WeekComparison;
  averageTicket: WeekComparison;
  daily: WeeklyDailyPoint[];
  paymentMix: WeeklyPaymentMix | null;
  topProducts: WeeklyTopProduct[];
  monthGoals: WeeklyMonthGoals;
  unavailable: string[];
  generatedAt: string;
}

export interface PublishedWeeklyReport {
  id: string;
  posConfigId: number;
  storeName: string;
  weekStart: string;
  weekEnd: string;
  publishedAt: string;
  content: ReportDocument;
  kpis: WeeklyReportKpis | null;
  /** Secciones publicadas. Puede faltar si la API es anterior: entonces se muestran todas. */
  sections?: WeeklyReportSection[];
  /** Checklist publicado con lo cumplido. Puede faltar si la API es anterior. */
  checklist?: PublishedChecklistItem[];
}

export interface PublishedWeeklyReportItem {
  id: string;
  weekStart: string;
  weekEnd: string;
  publishedAt: string;
}

export interface Paginated<T> {
  items: T[];
  meta: PaginationMeta;
}

export interface SaveWeeklyReportPayload {
  posConfigId: number;
  weekEnd: string;
  content: ReportDocument;
  sections: WeeklyReportSection[];
  checklist: ChecklistItem[];
  version: number;
}

/** Tiendas cuyos Vendedores ven el Informe semanal (Administración → Informe semanal). */
export interface WeeklyReportAccess {
  enabledPosConfigIds: number[];
}
