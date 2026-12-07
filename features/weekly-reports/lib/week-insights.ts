import { CalendarHeart, Package, Target, TrendingDown, TrendingUp, Users } from "lucide-react";
import type { Insight } from "@/design-system/components/insight-list";
import type { MonthGoal, WeeklyMonthGoals, WeeklyReportKpis } from "../types/weekly-reports.types";
import { todayStoreDate } from "./report-week";

// "Lo más importante" de la semana en frases cortas, calculado de los KPIs
// (sin IA): así el admin y la tienda entienden la semana de un vistazo.

const WEEKDAY_NAMES = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const MONTH_NAMES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

export interface Formatters {
  money: (value: number) => string;
  integer: (value: number) => string;
}

/** "2026-12-03" -> "jueves 3". */
export function weekdayName(date: string): string {
  const parsed = new Date(`${date}T00:00:00Z`);
  return `${WEEKDAY_NAMES[parsed.getUTCDay()]} ${parsed.getUTCDate()}`;
}

export interface MonthPace {
  /** Dónde debería ir una meta a esta altura del mes (en puntos); null si el mes ya cerró. */
  expectedPercent: number | null;
  /** Días que quedan del mes contando hoy; 0 si el mes ya cerró. */
  daysLeft: number;
}

/**
 * Ritmo esperado del mes de las metas. El real del mes en curso va "hasta
 * ayer" (igual que el panel), así que a esta fecha se espera haber cubierto
 * los días ya cerrados.
 */
export function monthPace(goals: WeeklyMonthGoals, today = todayStoreDate()): MonthPace {
  if (!goals.isCurrentMonth) return { expectedPercent: null, daysLeft: 0 };
  const daysInMonth = new Date(Date.UTC(goals.year, goals.month, 0)).getUTCDate();
  const closedDays = Math.max(0, Number(today.slice(8, 10)) - 1);
  return { expectedPercent: (closedDays / daysInMonth) * 100, daysLeft: daysInMonth - closedDays };
}

/** "Faltan $27,600 (unos $1,150 por día)". */
export function remainingText(goal: MonthGoal | null, pace: MonthPace, format: (value: number) => string, perDay = true): string | null {
  if (!goal || goal.target === null) return null;
  const missing = goal.target - goal.actual;
  if (missing <= 0) return null;
  const daily = perDay && pace.daysLeft > 0 ? ` (unos ${format(missing / pace.daysLeft)} por día)` : "";
  return `Faltan ${format(missing)}${daily}`;
}

function pct(value: number): string {
  return `${Math.abs(value).toFixed(1)}%`;
}

export function buildWeekInsights(kpis: WeeklyReportKpis, format: Formatters, today = todayStoreDate()): Insight[] {
  const insights: Insight[] = [];
  const { revenue, orders, averageTicket } = kpis;

  // 1. ¿Vendimos más o menos?
  if (revenue.changePercent !== null && Math.abs(revenue.changePercent) >= 0.05) {
    const up = revenue.changePercent > 0;
    insights.push({
      key: "revenue",
      tone: up ? "good" : "warning",
      icon: up ? TrendingUp : TrendingDown,
      title: `Se vendió ${pct(revenue.changePercent)} ${up ? "más" : "menos"} que la semana pasada`,
      detail: `${format.money(revenue.current)} contra ${format.money(revenue.previous)}${kpis.isWeekClosed ? "" : " (hasta el mismo día)"}.`,
    });
  }

  // 2. ¿Por qué? Clientes contra lo que gastó cada uno.
  if (orders.changePercent !== null && averageTicket.changePercent !== null) {
    const moreClients = orders.changePercent > 0;
    const moreSpend = averageTicket.changePercent > 0;
    const title =
      moreClients && moreSpend
        ? "Llegaron más clientes y cada uno gastó más"
        : !moreClients && !moreSpend
          ? "Llegaron menos clientes y cada uno gastó menos"
          : moreClients
            ? "Llegaron más clientes, pero cada uno gastó menos"
            : "Llegaron menos clientes, pero cada uno gastó más";
    insights.push({
      key: "mix",
      tone: moreClients && moreSpend ? "good" : !moreClients && !moreSpend ? "warning" : "info",
      icon: Users,
      title,
      detail: `Órdenes ${orders.changePercent >= 0 ? "+" : "−"}${pct(orders.changePercent)} · Ticket promedio ${averageTicket.changePercent >= 0 ? "+" : "−"}${pct(averageTicket.changePercent)}`,
    });
  }

  // 3. Mejor día.
  const best = kpis.daily.filter((day) => day.revenue !== null && day.revenue > 0).sort((a, b) => (b.revenue ?? 0) - (a.revenue ?? 0))[0];
  if (best) {
    insights.push({
      key: "best-day",
      tone: "info",
      icon: CalendarHeart,
      title: `El mejor día fue el ${weekdayName(best.date)}`,
      detail: `${format.money(best.revenue ?? 0)} en ${format.integer(best.orders ?? 0)} órdenes.`,
    });
  }

  // 4. Producto estrella.
  const star = kpis.topProducts[0];
  if (star) {
    insights.push({
      key: "star",
      tone: "info",
      icon: Package,
      title: `Producto estrella: ${star.productName}`,
      detail: `${format.integer(star.quantity)} unidades · ${format.money(star.revenue)}`,
    });
  }

  // 5. Meta de venta del mes.
  const goal = kpis.monthGoals.sales;
  if (goal && goal.target !== null && goal.reachPercent !== null) {
    const pace = monthPace(kpis.monthGoals, today);
    const monthName = MONTH_NAMES[kpis.monthGoals.month - 1];
    const missing = remainingText(goal, pace, format.money);
    if (goal.reachPercent >= 100) {
      insights.push({ key: "goal", tone: "good", icon: Target, title: `¡Meta de venta de ${monthName} cumplida!`, detail: `Van ${goal.reachPercent.toFixed(0)}% de la meta.` });
    } else if (pace.expectedPercent === null) {
      insights.push({ key: "goal", tone: "warning", icon: Target, title: `La meta de venta de ${monthName} quedó en ${goal.reachPercent.toFixed(0)}%`, detail: missing ?? undefined });
    } else {
      const ahead = goal.reachPercent >= pace.expectedPercent;
      insights.push({
        key: "goal",
        tone: ahead ? "good" : "warning",
        icon: Target,
        title: ahead ? `Van al ritmo de la meta de venta de ${monthName}` : `Van atrás en la meta de venta de ${monthName}`,
        detail: `Llevan ${goal.reachPercent.toFixed(0)}% y a esta fecha deberían ir en ${pace.expectedPercent.toFixed(0)}%.${missing ? ` ${missing}.` : ""}`,
      });
    }
  }

  return insights;
}
