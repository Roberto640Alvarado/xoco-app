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
