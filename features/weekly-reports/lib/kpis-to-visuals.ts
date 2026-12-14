import type { DayComparisonPoint } from "@/design-system/components/day-comparison-chart";
import type { AiChart } from "@/types/ai-visuals";
import type { WeekComparison, WeeklyReportKpis } from "../types/weekly-reports.types";
import { dayMonth, weekdayDay } from "./report-week";

// La venta por día se dibuja con el mismo visor de gráficas de Xoco IA, así
// se ve igual que lo que se trae del chat.

/** Venta por día: esta semana contra la semana anterior. */
export function dailyRevenueChart(kpis: WeeklyReportKpis): AiChart {
  return {
    titulo: "Venta por día: esta semana contra la pasada",
    tipo: "barras",
    etiquetas: kpis.daily.map((day) => weekdayDay(day.date)),
    series: [
      { nombre: "Esta semana", valores: kpis.daily.map((day) => day.revenue ?? 0) },
      { nombre: "Semana anterior", valores: kpis.daily.map((day) => day.previousRevenue) },
    ],
    formato: "moneda",
    nota: kpis.isWeekClosed ? undefined : `La semana va al ${dayMonth(kpis.throughDate)}: los días que faltan salen en cero.`,
  };
}

const dayTicket = (revenue: number, orders: number) => (orders > 0 ? Math.round((revenue / orders) * 100) / 100 : 0);

/**
 * Órdenes (clientes) y ticket promedio de cada día contra el mismo día de la
 * semana pasada, para DayComparisonChart. Los días que aún no llegan van en
 * null (sin barra), no en cero, así no parece que no se vendió nada.
 */
export function dailyClientsTicketPoints(kpis: WeeklyReportKpis): { orders: DayComparisonPoint[]; ticket: DayComparisonPoint[] } {
  const orders: DayComparisonPoint[] = [];
  const ticketPoints: DayComparisonPoint[] = [];
  for (const day of kpis.daily) {
    const arrived = day.orders !== null && day.date <= kpis.throughDate;
    const label = weekdayDay(day.date);
    orders.push({ label, current: arrived ? (day.orders ?? 0) : null, previous: day.previousOrders });
    ticketPoints.push({ label, current: arrived ? dayTicket(day.revenue ?? 0, day.orders ?? 0) : null, previous: dayTicket(day.previousRevenue, day.previousOrders) });
  }
  return { orders, ticket: ticketPoints };
}

/** Los KPIs en texto, para el botón Copiar del informe. */
export function kpisToText(kpis: WeeklyReportKpis, format: { money: (value: number) => string; integer: (value: number) => string }): string {
  const change = (comparison: WeekComparison) => (comparison.changePercent === null ? "" : ` (${comparison.changePercent > 0 ? "+" : ""}${comparison.changePercent.toFixed(1)}% vs. semana anterior)`);
  const lines = [
    `Venta: ${format.money(kpis.revenue.current)}${change(kpis.revenue)}`,
    `Órdenes: ${format.integer(kpis.orders.current)}${change(kpis.orders)}`,
    `Ticket promedio: ${format.money(kpis.averageTicket.current)}${change(kpis.averageTicket)}`,
  ];
  const methods = kpis.paymentMix?.methods ?? [];
  if (methods.length > 0) lines.push(`Pagos: ${methods.map((method) => `${method.name} ${format.money(method.amount)} (${method.percent.toFixed(0)}%)`).join(", ")}`);
  if (kpis.monthGoals.sales?.reachPercent != null) lines.push(`Avance de la meta de venta del mes: ${kpis.monthGoals.sales.reachPercent.toFixed(1)}%`);
  return lines.join("\n");
}
