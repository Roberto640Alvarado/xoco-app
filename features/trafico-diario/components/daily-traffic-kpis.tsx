"use client";

import { Award, CalendarRange, Footprints, Target } from "lucide-react";
import { KpiCard, type KpiCardTone } from "@/design-system/components/kpi-card";
import { formatInteger, formatPercent, formatShortDate, formatWeekdayLong } from "@/lib/format";
import type { MonthTrafficStats } from "../lib/month-traffic-stats";

interface MonthGoal {
  actualOrders: number;
  targetOrders: number | null;
  reachPercent: number | null;
}

interface DailyTrafficKpisProps {
  goal: MonthGoal | null;
  goalLoading: boolean;
  current: MonthTrafficStats;
  previous: MonthTrafficStats;
  previousMonthName: string;
  trafficLoading: boolean;
  trafficError: boolean;
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Avance del mes contra la meta y el ritmo diario contra el mes anterior. */
export function DailyTrafficKpis({ goal, goalLoading, current, previous, previousMonthName, trafficLoading, trafficError }: DailyTrafficKpisProps) {
  const target = goal?.targetOrders ?? null;
  const missing = goal && target != null ? target - goal.actualOrders : null;

  const change = previous.average > 0 && current.average > 0 ? ((current.average - previous.average) / previous.average) * 100 : null;
  const tone: KpiCardTone = change == null ? "muted" : change > 0.5 ? "up" : change < -0.5 ? "down" : "muted";
  const changeText =
    change == null
      ? `Sin datos de ${previousMonthName}`
      : `${change >= 0 ? "+" : "−"}${Math.abs(change).toFixed(0)}% contra ${previousMonthName} (${formatInteger(previous.average)})`;

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      <KpiCard
        label="Visitas a la fecha"
        icon={Footprints}
        value={formatInteger(goal?.actualOrders ?? 0)}
        footnote={target != null ? `De ${formatInteger(target)} de meta del mes` : "Sin meta definida"}
        isLoading={goalLoading}
      />
      <KpiCard
        label="Alcance de meta"
        icon={Target}
        value={formatPercent(goal?.reachPercent ?? null)}
        footnote={missing == null ? "Sin meta definida" : missing > 0 ? `Faltan ${formatInteger(missing)} visitas` : "Meta del mes cumplida"}
        tone={missing != null && missing <= 0 ? "up" : "muted"}
        isLoading={goalLoading}
      />
      <KpiCard
        label="Promedio por día"
        icon={CalendarRange}
        value={formatInteger(current.average)}
        footnote={changeText}
        tone={tone}
        isLoading={trafficLoading}
        isError={trafficError}
      />
      <KpiCard
        label="Mejor día del mes"
        icon={Award}
        value={current.best ? formatInteger(current.best.orderCount) : "—"}
        footnote={current.best ? `${capitalize(formatWeekdayLong(current.best.date))} ${formatShortDate(current.best.date)}` : "Sin ventas en el mes"}
        isLoading={trafficLoading}
        isError={trafficError}
      />
    </div>
  );
}
