"use client";

import { ArrowLeftRight, Receipt, Store, Target } from "lucide-react";
import { KpiCard, type KpiCardTone } from "@/design-system/components/kpi-card";
import { formatCurrency, formatPercent } from "@/lib/format";
import type { TicketGoalSummaryItem } from "../types/ticket-goals.types";
import type { TicketRowValues } from "../lib/ticket-goals-average";

interface AverageTicketKpisProps {
  items: TicketGoalSummaryItem[];
  average: TicketRowValues;
  isLoading: boolean;
  isError: boolean;
}

function signedCurrency(value: number): string {
  return `${value >= 0 ? "+" : "−"}${formatCurrency(Math.abs(value))}`;
}

/** Las cuatro cifras del mes: promedio entre tiendas (como la fila "Promedio" del Excel). */
export function AverageTicketKpis({ items, average, isLoading, isError }: AverageTicketKpisProps) {
  const state = { isLoading, isError };
  const { actualAverageTicket, targetAverageTicket, difference, reachPercent } = average;
  const withGoal = items.filter((item) => item.targetAverageTicket != null);
  const onTarget = withGoal.filter((item) => (item.difference ?? -1) >= 0).length;
  const differenceTone: KpiCardTone = difference == null ? "muted" : difference >= 0 ? "up" : "down";

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      <KpiCard
        label="Ticket promedio"
        icon={Receipt}
        value={formatCurrency(actualAverageTicket)}
        footnote={targetAverageTicket != null ? `Meta ${formatCurrency(targetAverageTicket)}` : "Sin meta definida"}
        {...state}
      />
      <KpiCard
        label="Cumplimiento"
        icon={Target}
        value={formatPercent(reachPercent)}
        footnote="Promedio entre tiendas"
        tone={reachPercent != null && reachPercent >= 1 ? "up" : "muted"}
        {...state}
      />
      <KpiCard
        label="Diferencia contra la meta"
        icon={ArrowLeftRight}
        value={difference != null ? signedCurrency(difference) : "—"}
        footnote={difference == null ? "Sin meta definida" : difference >= 0 ? "Arriba de la meta, por ticket" : "Abajo de la meta, por ticket"}
        tone={differenceTone}
        {...state}
      />
      <KpiCard
        label="Tiendas en meta"
        icon={Store}
        value={withGoal.length > 0 ? `${onTarget} de ${withGoal.length}` : "—"}
        footnote={withGoal.length > 0 ? "Con ticket igual o mayor a su meta" : "Sin metas definidas"}
        tone={withGoal.length > 0 && onTarget === withGoal.length ? "up" : "muted"}
        {...state}
      />
    </div>
  );
}
