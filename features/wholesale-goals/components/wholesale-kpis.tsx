"use client";

import { DollarSign, Hourglass, Target, TrendingUp } from "lucide-react";
import { KpiCard, type KpiCardTone } from "@/design-system/components/kpi-card";
import { formatCurrency, formatPercent } from "@/lib/format";
import type { WholesaleRowValues } from "../lib/wholesale-totals";

interface WholesaleKpisProps {
  totals: WholesaleRowValues;
  previousRevenue: number;
  previousMonthName: string;
  isLoading: boolean;
  isError: boolean;
  previousLoading: boolean;
}

/** Las cuatro cifras del mes de todos los clientes de mayoreo. */
export function WholesaleKpis({ totals, previousRevenue, previousMonthName, isLoading, isError, previousLoading }: WholesaleKpisProps) {
  const state = { isLoading, isError };
  const { actualRevenue, targetRevenue, reachPercent, pendingValue } = totals;
  const reached = pendingValue != null && pendingValue <= 0;
  const change = previousRevenue > 0 ? ((actualRevenue - previousRevenue) / previousRevenue) * 100 : null;
  const tone: KpiCardTone = change == null ? "muted" : change > 0.5 ? "up" : change < -0.5 ? "down" : "muted";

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
        label={`Contra ${previousMonthName}`}
        icon={TrendingUp}
        value={change == null ? "—" : `${change >= 0 ? "+" : "−"}${Math.abs(change).toFixed(0)}%`}
        footnote={`${previousMonthName.charAt(0).toUpperCase()}${previousMonthName.slice(1)} cerró en ${formatCurrency(previousRevenue)}`}
        tone={tone}
        isLoading={isLoading || previousLoading}
        isError={isError}
      />
    </div>
  );
}
