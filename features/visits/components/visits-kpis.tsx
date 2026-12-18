"use client";

import { Award, CalendarRange, TrendingUp, Users } from "lucide-react";
import { KpiCard } from "@/design-system/components/kpi-card";
import { formatInteger, formatShortDate, formatWeekdayLong } from "@/lib/format";
import { VISITS_WINDOW_DAYS, type VisitsSummary } from "../lib/visits-summary";

interface VisitsKpisProps {
  summary: VisitsSummary;
  isLoading: boolean;
  isError: boolean;
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function VisitsKpis({ summary, isLoading, isError }: VisitsKpisProps) {
  const { total, daysWithData, average, best, lastWindow, changePercent } = summary;
  const state = { isLoading, isError };
  const change =
    changePercent === null
      ? { tone: "muted" as const, text: `Sin ${VISITS_WINDOW_DAYS} días anteriores en el rango` }
      : {
          tone: changePercent > 0.05 ? ("up" as const) : changePercent < -0.05 ? ("down" as const) : ("muted" as const),
          text: `${changePercent >= 0 ? "+" : "−"}${Math.abs(changePercent).toFixed(0)}% contra los ${VISITS_WINDOW_DAYS} días anteriores`,
        };

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      <KpiCard
        label="Visitas totales"
        icon={Users}
        value={formatInteger(total)}
        footnote={`${daysWithData} ${daysWithData === 1 ? "día" : "días"} con ventas`}
        {...state}
      />
      <KpiCard label="Promedio por día" icon={CalendarRange} value={formatInteger(average)} footnote="Órdenes por día con ventas" {...state} />
      <KpiCard
        label="Mejor día"
        icon={Award}
        value={best ? formatInteger(best.orderCount) : "—"}
        footnote={best ? `${capitalize(formatWeekdayLong(best.date))} ${formatShortDate(best.date)}` : "Sin ventas en el rango"}
        {...state}
      />
      <KpiCard
        label={`Últimos ${VISITS_WINDOW_DAYS} días`}
        icon={TrendingUp}
        value={formatInteger(lastWindow)}
        footnote={change.text}
        tone={change.tone}
        {...state}
      />
    </div>
  );
}
