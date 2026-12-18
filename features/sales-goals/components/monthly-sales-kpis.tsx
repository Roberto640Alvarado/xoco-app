"use client";

import { CalendarClock, DollarSign, Hourglass, Target } from "lucide-react";
import { KpiCard } from "@/design-system/components/kpi-card";
import { formatCurrency, formatPercent } from "@/lib/format";
import type { SalesGoalRowValues } from "../lib/sales-goals-totals";

interface MonthlySalesKpisProps {
  totals: SalesGoalRowValues;
  daysLeft: number;
  isLoading: boolean;
  isError: boolean;
}

/** Las cuatro cifras del mes de todas las tiendas juntas. */
export function MonthlySalesKpis({ totals, daysLeft, isLoading, isError }: MonthlySalesKpisProps) {
  const state = { isLoading, isError };
  const { actualRevenue, targetRevenue, reachPercent, pendingValue } = totals;
  const reached = pendingValue != null && pendingValue <= 0;
  const dailyNeeded = pendingValue != null && pendingValue > 0 && daysLeft > 0 ? pendingValue / daysLeft : null;

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      <KpiCard
        label="Venta a la fecha"
        icon={DollarSign}
        value={formatCurrency(actualRevenue)}
        footnote={targetRevenue != null ? `De ${formatCurrency(targetRevenue)} de meta del mes` : "Sin meta definida"}
        {...state}
      />
      <KpiCard
        label="Cumplimiento"
        icon={Target}
        value={formatPercent(reachPercent)}
        footnote={pendingValue == null ? "Sin meta definida" : reached ? "Meta del mes cumplida" : "De la meta del mes"}
        tone={reached ? "up" : "muted"}
        {...state}
      />
      <KpiCard
        label="Valor pendiente"
        icon={Hourglass}
        value={pendingValue != null ? formatCurrency(Math.max(pendingValue, 0)) : "—"}
        footnote={pendingValue == null ? "Sin meta definida" : reached ? "Nada pendiente" : "Para llegar a la meta"}
        {...state}
      />
      <KpiCard
        label="Venta diaria necesaria"
        icon={CalendarClock}
        value={dailyNeeded != null ? formatCurrency(dailyNeeded) : "—"}
        footnote={
          daysLeft === 0 ? "El mes ya cerró" : reached ? "Meta del mes cumplida" : `Entre todas las tiendas · ${daysLeft} ${daysLeft === 1 ? "día" : "días"} (con hoy)`
        }
        {...state}
      />
    </div>
  );
}
