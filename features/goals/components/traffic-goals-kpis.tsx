"use client";

import { CalendarClock, Footprints, Target, TrendingUp } from "lucide-react";
import { KpiCard, type KpiCardTone } from "@/design-system/components/kpi-card";
import { formatInteger, formatPercent } from "@/lib/format";
import type { TrafficGoalsTotals } from "../lib/traffic-goals-totals";

interface TrafficGoalsKpisProps {
  totals: TrafficGoalsTotals;
  isLoading: boolean;
  isError: boolean;
}

/** Las cuatro cifras del mes de todas las tiendas juntas. */
export function TrafficGoalsKpis({ totals, isLoading, isError }: TrafficGoalsKpisProps) {
  const state = { isLoading, isError };
  const { actualOrders, targetOrders, reachPercent, missingOrders, dailyNeededOrders, projectedOrders, projectedReachPercent, daysLeft } = totals;

  const projectionTone: KpiCardTone =
    projectedReachPercent == null ? "muted" : projectedReachPercent >= 1 ? "up" : "down";
  const projectionText =
    projectedReachPercent == null
      ? "Sin meta definida"
      : projectedReachPercent >= 1
        ? `Cierra en ${formatPercent(projectedReachPercent)} de la meta`
        : `Quedaría en ${formatPercent(projectedReachPercent)} de la meta`;

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      <KpiCard
        label="Visitas a la fecha"
        icon={Footprints}
        value={formatInteger(actualOrders)}
        footnote={targetOrders != null ? `De ${formatInteger(targetOrders)} de meta del mes` : "Sin meta definida"}
        {...state}
      />
      <KpiCard
        label="Alcance a la fecha"
        icon={Target}
        value={formatPercent(reachPercent)}
        footnote={
          missingOrders == null
            ? "Sin meta definida"
            : missingOrders > 0
              ? `Faltan ${formatInteger(missingOrders)} visitas`
              : "Meta del mes cumplida"
        }
        tone={missingOrders != null && missingOrders <= 0 ? "up" : "muted"}
        {...state}
      />
      <KpiCard
        label="Proyección de cierre"
        icon={TrendingUp}
        value={formatInteger(projectedOrders)}
        footnote={projectionText}
        tone={projectionTone}
        {...state}
      />
      <KpiCard
        label="Visitas diarias necesarias"
        icon={CalendarClock}
        value={dailyNeededOrders != null ? formatInteger(dailyNeededOrders) : "—"}
        footnote={daysLeft > 0 ? `Entre todas las tiendas · ${daysLeft} ${daysLeft === 1 ? "día" : "días"} restantes` : "El mes ya cerró"}
        {...state}
      />
    </div>
  );
}
