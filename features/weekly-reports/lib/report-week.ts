// Semana del informe: de SÁBADO a VIERNES, identificada por su viernes
// (mismo criterio que xoco-api, src/weekly-reports/utils/report-week.util.ts).
// Las fechas son días locales "YYYY-MM-DD" y se calculan en UTC para que el
// huso del navegador no mueva el día.

const FRIDAY = 5;
const DAY_MS = 24 * 60 * 60 * 1000;
const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const WEEKDAYS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

function toUtc(date: string): Date {
  return new Date(`${date}T00:00:00Z`);
}

function toIso(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function shiftDays(date: string, days: number): string {
  return toIso(new Date(toUtc(date).getTime() + days * DAY_MS));
}

export function isFriday(date: string | null | undefined): date is string {
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = toUtc(date);
  return !Number.isNaN(parsed.getTime()) && toIso(parsed) === date && parsed.getUTCDay() === FRIDAY;
}

/** Viernes de la semana (sáb–vie) a la que pertenece `date`. */
export function weekEndOf(date: string): string {
  const day = toUtc(date).getUTCDay();
  return shiftDays(date, (FRIDAY - day + 7) % 7);
}

export function weekStartOf(weekEnd: string): string {
  return shiftDays(weekEnd, -6);
}

/** Hoy en El Salvador (UTC-6, sin horario de verano), igual que la API. */
export function todayStoreDate(): string {
  return toIso(new Date(Date.now() - 6 * 60 * 60 * 1000));
}

export function currentWeekEnd(): string {
  return weekEndOf(todayStoreDate());
}

/** "2026-11-28" -> "28 nov". */
export function dayMonth(date: string): string {
  const parsed = toUtc(date);
  return `${parsed.getUTCDate()} ${MONTHS[parsed.getUTCMonth()]}`;
}

/** "2026-11-28" -> "Sáb 28". */
export function weekdayDay(date: string): string {
  const parsed = toUtc(date);
  return `${WEEKDAYS[parsed.getUTCDay()]} ${parsed.getUTCDate()}`;
}

/** "Semana del 28 nov al 4 dic". */
export function weekLabel(weekEnd: string): string {
  return `${dayMonth(weekStartOf(weekEnd))} – ${dayMonth(weekEnd)}`;
}
