"use client";

import { Award, CalendarRange, Receipt, Target } from "lucide-react";
import { KpiCard, type KpiCardTone } from "@/design-system/components/kpi-card";
import { formatCurrency, formatPercent, formatShortDate, formatWeekdayLong } from "@/lib/format";
import type { MonthTicketStats } from "../lib/month-ticket-stats";

interface MonthGoal {
  actualAverageTicket: number;
  targetAverageTicket: number | null;
  reachPercent: number | null;
}

interface DailyTicketKpisProps {
  goal: MonthGoal | null;
  goalLoading: boolean;
  current: MonthTicketStats;
  previous: MonthTicketStats;
  previousMonthName: string;
  ticketLoading: boolean;
  ticketError: boolean;
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Avance del ticket contra la meta y contra el mes anterior. */
export function DailyTicketKpis({ goal, goalLoading, current, previous, previousMonthName, ticketLoading, ticketError }: DailyTicketKpisProps) {
  const target = goal?.targetAverageTicket ?? null;
  const difference = goal && target != null ? goal.actualAverageTicket - target : null;
  const change = current.average != null && previous.average ? ((current.average - previous.average) / previous.average) * 100 : null;
  const tone: KpiCardTone = change == null ? "muted" : change > 0.5 ? "up" : change < -0.5 ? "down" : "muted";

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      <KpiCard
        label="Ticket a la fecha"
        icon={Receipt}
        value={formatCurrency(goal?.actualAverageTicket ?? 0)}
        footnote={target != null ? `Meta ${formatCurrency(target)}` : "Sin meta definida"}
        isLoading={goalLoading}
      />
      <KpiCard
        label="Alcance de meta"
        icon={Target}
        value={formatPercent(goal?.reachPercent ?? null)}
        footnote={difference == null ? "Sin meta definida" : `${difference >= 0 ? "+" : "−"}${formatCurrency(Math.abs(difference))} ${difference >= 0 ? "arriba" : "abajo"} de la meta`}
        tone={difference == null ? "muted" : difference >= 0 ? "up" : "down"}
        isLoading={goalLoading}
      />
      <KpiCard
        label="Contra el mes anterior"
        icon={CalendarRange}
        value={change == null ? "—" : `${change >= 0 ? "+" : "−"}${Math.abs(change).toFixed(0)}%`}
        footnote={previous.average != null ? `${capitalize(previousMonthName)}: ${formatCurrency(previous.average)} por ticket` : `Sin datos de ${previousMonthName}`}
        tone={tone}
        isLoading={ticketLoading}
        isError={ticketError}
      />
      <KpiCard
        label="Mejor ticket del mes"
        icon={Award}
        value={current.best ? formatCurrency(current.best.ticket) : "—"}
        footnote={current.best ? `${capitalize(formatWeekdayLong(current.best.date))} ${formatShortDate(current.best.date)}` : "Sin órdenes en el mes"}
        isLoading={ticketLoading}
        isError={ticketError}
      />
    </div>
  );
}
