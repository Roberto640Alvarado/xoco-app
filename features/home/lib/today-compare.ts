/** Contra qué día se comparan Ventas de hoy y Visitas de hoy (mismo valor que la API). */
export type TodayCompare = "semana" | "ayer" | "mes" | "anio" | "fecha";

/** Lo elegido en el filtro: una opción rápida o un día a mano ("fecha" + date). */
export interface CompareChoice {
  compare: TodayCompare;
  /** YYYY-MM-DD; solo con compare = "fecha". */
  date?: string;
}

export const DEFAULT_COMPARE: CompareChoice = { compare: "semana" };

/** Opciones rápidas del filtro, en orden. */
export const COMPARE_PRESETS: { value: Exclude<TodayCompare, "fecha">; label: string }[] = [
  { value: "semana", label: "Semana pasada" },
  { value: "ayer", label: "Ayer" },
  { value: "mes", label: "Mes anterior" },
  { value: "anio", label: "Año pasado" },
];

export interface CompareText {
  /** Para leyendas y etiquetas: "Semana pasada", "Ayer", "Mes anterior", "Año pasado" o "11 dic". */
  short: string;
  /** Para frases: "el viernes pasado", "ayer", "el 18 de noviembre", "el 18 de diciembre de 2025". */
  phrase: string;
}

const UTC = "UTC";
const WEEKDAY = new Intl.DateTimeFormat("es-SV", { weekday: "long", timeZone: UTC });
const DAY_MONTH = new Intl.DateTimeFormat("es-SV", { day: "numeric", month: "long", timeZone: UTC });
const DAY_MONTH_YEAR = new Intl.DateTimeFormat("es-SV", { day: "numeric", month: "long", year: "numeric", timeZone: UTC });
const SHORT = new Intl.DateTimeFormat("es-SV", { weekday: "short", day: "numeric", month: "short", timeZone: UTC });
const SHORT_YEAR = new Intl.DateTimeFormat("es-SV", { day: "numeric", month: "short", year: "numeric", timeZone: UTC });
const STORE_DAY = new Intl.DateTimeFormat("en-CA", { timeZone: "America/El_Salvador" });

function toDate(iso: string): Date {
  return new Date(`${iso}T12:00:00Z`);
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** Hoy en El Salvador (YYYY-MM-DD). */
export function storeToday(): string {
  return STORE_DAY.format(new Date());
}

/** Suma días a un YYYY-MM-DD. */
export function shiftIso(iso: string, days: number): string {
  const date = toDate(iso);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/** El día contra el que se compara `today` (mismas reglas que la API). */
export function compareDateFor(today: string, choice: CompareChoice): string | undefined {
  const [year, month, day] = today.split("-").map(Number);
  switch (choice.compare) {
    case "ayer":
      return shiftIso(today, -1);
    case "mes": {
      const prevYear = month === 1 ? year - 1 : year;
      const prevMonth = month === 1 ? 12 : month - 1;
      return `${prevYear}-${pad(prevMonth)}-${pad(Math.min(day, daysInMonth(prevYear, prevMonth)))}`;
    }
    case "anio":
      return `${year - 1}-${pad(month)}-${pad(Math.min(day, daysInMonth(year - 1, month)))}`;
    case "fecha":
      return choice.date;
    default:
      return shiftIso(today, -7);
  }
}

/** "vie, 11 dic" (o con año si no es el año de hoy): la fecha bajo cada opción del filtro. */
export function compareDateHint(iso: string | undefined, today: string): string {
  if (!iso) return "";
  return iso.slice(0, 4) === today.slice(0, 4) ? SHORT.format(toDate(iso)) : SHORT_YEAR.format(toDate(iso));
}

/** Textos de la comparación elegida; `date` es el día contra el que se compara (YYYY-MM-DD). */
export function compareText(compare: TodayCompare, date?: string): CompareText {
  const day = date ? toDate(date) : null;
  switch (compare) {
    case "ayer":
      return { short: "Ayer", phrase: "ayer" };
    case "mes":
      return { short: "Mes anterior", phrase: day ? `el ${DAY_MONTH.format(day)}` : "el mismo día del mes anterior" };
    case "anio":
      return { short: "Año pasado", phrase: day ? `el ${DAY_MONTH_YEAR.format(day)}` : "el mismo día del año pasado" };
    case "fecha": {
      if (!day || !date) return { short: "Otro día", phrase: "el día elegido" };
      const sameYear = date.slice(0, 4) === storeToday().slice(0, 4);
      return {
        short: sameYear ? DAY_MONTH.format(day) : DAY_MONTH_YEAR.format(day),
        phrase: `el ${WEEKDAY.format(day)} ${sameYear ? DAY_MONTH.format(day) : DAY_MONTH_YEAR.format(day)}`,
      };
    }
    default:
      return { short: "Semana pasada", phrase: day ? `el ${WEEKDAY.format(day)} pasado` : "la semana pasada" };
  }
}
