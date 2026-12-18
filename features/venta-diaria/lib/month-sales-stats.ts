import type { DailySalesPoint } from "@/features/sales/types/sales.types";

export interface MonthSalesStats {
  total: number;
  daysWithSales: number;
  /** Venta promedio por día con ventas. */
  average: number;
  best: DailySalesPoint | null;
}

/** Cifras de un mes de Venta diaria. Los días sin venta no bajan el promedio. */
export function monthSalesStats(points: DailySalesPoint[] | undefined): MonthSalesStats {
  const days = (points ?? []).filter((point) => point.totalRevenue > 0);
  const total = days.reduce((sum, point) => sum + point.totalRevenue, 0);
  const best = days.reduce<DailySalesPoint | null>((top, point) => (top === null || point.totalRevenue > top.totalRevenue ? point : top), null);
  return { total, daysWithSales: days.length, average: days.length > 0 ? total / days.length : 0, best };
}
