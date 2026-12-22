import { ConciergeBell, ShoppingBasket, UserCheck, UserCog, type LucideIcon } from "lucide-react";
import type { BlockPhase, ChecklistCount, ChecklistLevel, ChecklistWeekCell } from "../types/store-checklists.types";

/** "14:00" -> "2:00 p. m." */
export function formatTime(time: string): string {
  const [hours, minutes] = time.split(":").map(Number);
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${hour12}:${String(minutes).padStart(2, "0")} ${hours < 12 ? "a. m." : "p. m."}`;
}

/** "10:00 a. m. – 12:00 p. m." o null si el bloque no tiene hora. */
export function formatRange(startTime: string | null, endTime: string | null): string | null {
  if (!startTime) return null;
  return endTime ? `${formatTime(startTime)} – ${formatTime(endTime)}` : `Desde las ${formatTime(startTime)}`;
}

/** 95 -> "1 h 35 min"; 20 -> "20 min". */
export function formatMinutes(total: number): string {
  if (total < 60) return `${total} min`;
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  return minutes ? `${hours} h ${minutes} min` : `${hours} h`;
}

const DAY_FORMAT = new Intl.DateTimeFormat("es-SV", { weekday: "long", day: "numeric", month: "long" });
const WEEKDAY_SHORT = new Intl.DateTimeFormat("es-SV", { weekday: "short" });

/** "2026-12-14" -> "lunes, 14 de diciembre". */
export function formatDay(date: string): string {
  return DAY_FORMAT.format(new Date(`${date}T12:00:00`));
}

/** "2026-12-14" -> { weekday: "lun", day: 14 }. */
export function weekdayParts(date: string): { weekday: string; day: number } {
  return { weekday: WEEKDAY_SHORT.format(new Date(`${date}T12:00:00`)).replace(".", ""), day: Number(date.slice(8, 10)) };
}

export function shiftDate(date: string, days: number): string {
  const cursor = new Date(`${date}T00:00:00Z`);
  cursor.setUTCDate(cursor.getUTCDate() + days);
  return cursor.toISOString().slice(0, 10);
}

export const PHASE_LABEL: Record<BlockPhase, string> = {
  "sin-horario": "",
  proximo: "Próximo",
  "en-curso": "Ahora",
  terminado: "Ya pasó",
};

export const LEVEL_LABEL: Record<ChecklistLevel, string> = { SERVICIO: "Servicio", ADMINISTRADOR: "Administrador", ENCARGADO: "Encargado", CAJERO: "Cajero" };

/** Orden de las listas en el menú. */
export const CHECKLIST_LEVELS: ChecklistLevel[] = ["SERVICIO", "ADMINISTRADOR", "ENCARGADO", "CAJERO"];

/** Parte de la ruta de cada lista: /dashboard/listas-chequeo/<slug>. */
export const LEVEL_SLUG: Record<ChecklistLevel, string> = { SERVICIO: "servicio", ADMINISTRADOR: "administrador", ENCARGADO: "encargado", CAJERO: "cajero" };

export const LEVEL_ICON: Record<ChecklistLevel, LucideIcon> = { SERVICIO: ConciergeBell, ADMINISTRADOR: UserCog, ENCARGADO: UserCheck, CAJERO: ShoppingBasket };

/** Una frase de qué es cada lista (encabezado de Admin y Finanzas). */
export const LEVEL_DESCRIPTION: Record<ChecklistLevel, string> = {
  SERVICIO: "Apertura y cierre de cada tienda.",
  ADMINISTRADOR: "Los chequeos por horario del administrador de cada tienda.",
  ENCARGADO: "Las revisiones diarias del encargado de cada tienda.",
  CAJERO: "La apertura de caja y el cobro en cada tienda.",
};

const EMPTY_COUNT: ChecklistCount = { done: 0, no: 0, total: 0 };

/** Lo hecho de una lista en una casilla de la semana. */
export function levelCount(cell: ChecklistWeekCell, level: ChecklistLevel): ChecklistCount {
  switch (level) {
    case "SERVICIO":
      return cell.servicio;
    case "ADMINISTRADOR":
      return cell.administrador;
    case "ENCARGADO":
      return cell.encargado ?? EMPTY_COUNT;
    case "CAJERO":
      return cell.cajero ?? EMPTY_COUNT;
  }
}

/** Marcadas (hecho + no) sobre el total, de 0 a 100. */
export function percentMarked(count: ChecklistCount): number {
  return count.total ? Math.round(((count.done + count.no) / count.total) * 100) : 0;
}

export type ComplianceTone = "empty" | "partial" | "issues" | "complete" | "future";

/** Color de una casilla de la cuadrícula: completa, con "No", a medias o sin llenar. */
export function complianceTone(count: ChecklistCount, future: boolean): ComplianceTone {
  if (future) return "future";
  if (count.total === 0 || count.done + count.no === 0) return "empty";
  if (count.no > 0) return "issues";
  if (count.done === count.total) return "complete";
  return "partial";
}

/** Ruta de cada lista en el menú. */
export const LEVEL_HREF: Record<ChecklistLevel, string> = {
  SERVICIO: "/dashboard/listas-chequeo/servicio",
  ADMINISTRADOR: "/dashboard/listas-chequeo/administrador",
  ENCARGADO: "/dashboard/listas-chequeo/encargado",
  CAJERO: "/dashboard/listas-chequeo/cajero",
};

/** Id corto para un bloque o actividad nueva (letras, números, - y _; la API lo valida). */
export function newChecklistId(prefix: string): string {
  return `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}
