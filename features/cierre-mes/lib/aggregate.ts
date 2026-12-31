// Helpers puros para agregar los 3 endpoints de metas ya existentes
// (/goals, /sales-goals, /ticket-goals) en los totales de una sola
// empresa que necesita "Cierre del mes" — sin tocar xoco-api, este
// módulo es 100% de lectura sobre datos que ya exponen esos 3 módulos.

/** Suma tienda por tienda; si a alguna le falta el valor (meta sin
 * configurar), el total tampoco se puede calcular. */
export function sumOrNull(values: Array<number | null>): number | null {
  if (values.length === 0 || values.some((v) => v == null)) return null;
  return values.reduce<number>((sum, v) => sum + (v ?? 0), 0);
}

/** Promedio simple entre tiendas — igual mecanismo que la fila
 * "Promedio" de Ticket Promedio (features/ticket-goals/), no una suma:
 * un ticket promedio no tiene sentido sumado entre tiendas. */
export function averageOrNull(values: Array<number | null>): number | null {
  if (values.length === 0 || values.some((v) => v == null)) return null;
  return values.reduce<number>((sum, v) => sum + (v ?? 0), 0) / values.length;
}

/**
 * Ticket promedio de la empresa: promedio simple entre las tiendas que sí
 * vendieron ese mes. Una tienda sin ventas (ej. Sucursal Escalón antes de
 * abrir) trae ticket 0 y bajaría el promedio sin razón.
 */
export function averageTicketOrNull(values: Array<number | null>): number | null {
  return averageOrNull(values.filter((value) => value == null || value > 0));
}

export function divideOrNull(numerator: number | null, denominator: number | null): number | null {
  if (numerator == null || !denominator) return null;
  return numerator / denominator;
}

/** "Crecimiento o decrecimiento vs [mes anterior]" — % de cambio del
 * cierre del mes actual contra el total del mes anterior. `null` si no
 * hay una base contra la cual comparar (mes anterior en cero o sin dato). */
export function growthOrNull(current: number | null, previous: number | null): number | null {
  if (current == null || previous == null || previous === 0) return null;
  return (current - previous) / previous;
}

// Una sección del módulo (Tráfico / Venta / Ticket Promedio): mismos
// campos, sea cual sea la unidad (órdenes, $, $ de ticket).
export interface MonthCloseSection {
  previousTotal: number | null;
  closeTotal: number | null;
  growthPercent: number | null;
  /** Mismo mes del año pasado (ej. Diciembre 2025 para el cierre de Diciembre 2026). */
  lastYearTotal: number | null;
  /** Cambio del cierre contra el mismo mes del año pasado. */
  yearGrowthPercent: number | null;
  target: number | null;
  reachPercent: number | null;
}

export function buildSection(previousTotal: number | null, closeTotal: number | null, target: number | null, lastYearTotal: number | null = null): MonthCloseSection {
  return {
    previousTotal,
    closeTotal,
    growthPercent: growthOrNull(closeTotal, previousTotal),
    lastYearTotal,
    yearGrowthPercent: growthOrNull(closeTotal, lastYearTotal),
    target,
    reachPercent: divideOrNull(closeTotal, target),
  };
}
