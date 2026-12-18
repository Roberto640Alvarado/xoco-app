"use client";

import { Award, CalendarRange, DollarSign, Target } from "lucide-react";
import { KpiCard, type KpiCardTone } from "@/design-system/components/kpi-card";
import { formatCurrency, formatPercent, formatShortDate, formatWeekdayLong } from "@/lib/format";
import type { MonthSalesStats } from "../lib/month-sales-stats";

interface MonthGoal {
  actualRevenue: number;
  targetRevenue: number | null;
  reachPercent: number | null;
}

interface DailySalesKpisProps {
  goal: MonthGoal | null;
  goalLoading: boolean;
  current: MonthSalesStats;
  previous: MonthSalesStats;
  previousMonthName: string;
  salesLoading: boolean;
  salesError: boolean;
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Avance del mes contra la meta y el ritmo de venta diario contra el mes anterior. */
export function DailySalesKpis({ goal, goalLoading, current, previous, previousMonthName, salesLoading, salesError }: DailySalesKpisProps) {
  const target = goal?.targetRevenue ?? null;
  const missing = goal && target != null ? target - goal.actualRevenue : null;

  const change = previous.average > 0 && current.average > 0 ? ((current.average - previous.average) / previous.average) * 100 : null;
  const tone: KpiCardTone = change == null ? "muted" : change > 0.5 ? "up" : change < -0.5 ? "down" : "muted";
  const changeText =
    change == null
      ? `Sin datos de ${previousMonthName}`
      : `${change >= 0 ? "+" : "−"}${Math.abs(change).toFixed(0)}% contra ${previousMonthName} (${formatCurrency(previous.average)})`;

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      <KpiCard
        label="Venta a la fecha"
        icon={DollarSign}
        value={formatCurrency(goal?.actualRevenue ?? 0)}
        footnote={target != null ? `De ${formatCurrency(target)} de meta del mes` : "Sin meta definida"}
        isLoading={goalLoading}
      />
      <KpiCard
        label="Alcance de meta"
        icon={Target}
        value={formatPercent(goal?.reachPercent ?? null)}
        footnote={missing == null ? "Sin meta definida" : missing > 0 ? `Faltan ${formatCurrency(missing)}` : "Meta del mes cumplida"}
        tone={missing != null && missing <= 0 ? "up" : "muted"}
        isLoading={goalLoading}
      />
      <KpiCard
        label="Promedio por día"
        icon={CalendarRange}
        value={formatCurrency(current.average)}
        footnote={changeText}
        tone={tone}
        isLoading={salesLoading}
        isError={salesError}
      />
      <KpiCard
        label="Mejor día del mes"
        icon={Award}
        value={current.best ? formatCurrency(current.best.totalRevenue) : "—"}
        footnote={current.best ? `${capitalize(formatWeekdayLong(current.best.date))} ${formatShortDate(current.best.date)}` : "Sin ventas en el mes"}
        isLoading={salesLoading}
        isError={salesError}
      />
    </div>
  );
}
