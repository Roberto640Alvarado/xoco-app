import type { DailySalesPoint } from "@/features/sales/types/sales.types";
import { averageTicketOf } from "../types/ticket-diario.types";

export interface MonthTicketStats {
  /** Venta total / órdenes totales del mes (promedio ponderado, no el promedio de los días). */
  average: number | null;
  best: { date: string; ticket: number } | null;
}

/** Cifras de un mes de Ticket detallado. */
export function monthTicketStats(points: DailySalesPoint[] | undefined): MonthTicketStats {
  const list = points ?? [];
  const totals = list.reduce((acc, p) => ({ orders: acc.orders + p.orderCount, revenue: acc.revenue + p.totalRevenue }), { orders: 0, revenue: 0 });
  let best: MonthTicketStats["best"] = null;
  for (const point of list) {
    const ticket = averageTicketOf(point);
    if (ticket != null && (best === null || ticket > best.ticket)) best = { date: point.date, ticket };
  }
  return { average: totals.orders > 0 ? totals.revenue / totals.orders : null, best };
}
