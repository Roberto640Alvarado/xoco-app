import type { DailySalesPoint } from "@/features/sales/types/sales.types";

export const VISITS_WINDOW_DAYS = 7;

export interface VisitsSummary {
  total: number;
  /** Días del rango con al menos una orden. */
  daysWithData: number;
  /** Órdenes promedio por día con ventas. */
  average: number;
  best: DailySalesPoint | null;
  /** Suma de los últimos 7 días con ventas del rango. */
  lastWindow: number;
  /** % contra los 7 días con ventas anteriores; null si no hay 14 días. */
  changePercent: number | null;
}

/**
 * Cifras de las tarjetas de Visitas. Solo cuenta los días con órdenes: un día
 * en cero (ej. hoy antes de abrir) no baja el promedio ni la última semana.
 */
export function summarizeVisits(points: DailySalesPoint[]): VisitsSummary {
  const days = points.filter((point) => point.orderCount > 0);
  const total = days.reduce((sum, point) => sum + point.orderCount, 0);
  const best = days.reduce<DailySalesPoint | null>((top, point) => (top === null || point.orderCount > top.orderCount ? point : top), null);

  const sumOf = (slice: DailySalesPoint[]) => slice.reduce((sum, point) => sum + point.orderCount, 0);
  const lastWindow = sumOf(days.slice(-VISITS_WINDOW_DAYS));
  const hasPrevious = days.length >= VISITS_WINDOW_DAYS * 2;
  const previousWindow = hasPrevious ? sumOf(days.slice(-VISITS_WINDOW_DAYS * 2, -VISITS_WINDOW_DAYS)) : 0;
  const changePercent = hasPrevious && previousWindow > 0 ? ((lastWindow - previousWindow) / previousWindow) * 100 : null;

  return {
    total,
    daysWithData: days.length,
    average: days.length > 0 ? total / days.length : 0,
    best,
    lastWindow,
    changePercent,
  };
}
