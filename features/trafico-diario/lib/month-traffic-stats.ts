import type { DailySalesPoint } from "@/features/sales/types/sales.types";

export interface MonthTrafficStats {
  total: number;
  daysWithData: number;
  /** Órdenes promedio por día con ventas. */
  average: number;
  best: DailySalesPoint | null;
}

/** Cifras de un mes de Tráfico diario. Los días sin órdenes no bajan el promedio. */
export function monthTrafficStats(points: DailySalesPoint[] | undefined): MonthTrafficStats {
  const days = (points ?? []).filter((point) => point.orderCount > 0);
  const total = days.reduce((sum, point) => sum + point.orderCount, 0);
  const best = days.reduce<DailySalesPoint | null>((top, point) => (top === null || point.orderCount > top.orderCount ? point : top), null);
  return { total, daysWithData: days.length, average: days.length > 0 ? total / days.length : 0, best };
}
