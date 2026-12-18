"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Settings2 } from "lucide-react";
import { ReportHeader } from "@/features/page-guide/components/report-header";
import { MonthNavigator } from "@/components/filters/month-navigator";
import { ExportExcelButton } from "@/components/ui/export-excel-button";
import { money } from "@/lib/export-helpers";
import { currentMonthRef, monthLabel as formatMonthLabel, monthName, nextMonthOf, previousMonthOf, isSameMonth } from "@/lib/month";
import { useTicketGoalsSummary } from "../hooks/use-ticket-goals-summary";
import { TicketGoalPercentModal } from "./ticket-goal-percent-modal";
import { GoalReachChart } from "@/components/charts/goal-reach-chart";
import { AverageTicketKpis } from "./average-ticket-kpis";
import { AverageTicketStoreTable } from "./average-ticket-store-table";
import { averageTicketGoals } from "../lib/ticket-goals-average";
import { formatCurrency } from "@/lib/format";
import type { TicketGoalSummaryItem } from "../types/ticket-goals.types";

const EMPTY_ITEMS: TicketGoalSummaryItem[] = [];

// Tabla del módulo "Ticket Promedio": réplica de la hoja del Excel
// original (ver plan-history) — Tienda / [Mes] / Meta / Diferencia, fila
// "Promedio" al final. Mismo patrón de toolbar/navegador de mes que
// MonthlySalesTable (features/sales-goals/), con su propio modal de %.
export function AverageTicketTable() {
  const now = useMemo(() => new Date(), []);
  const currentMonth = useMemo(() => currentMonthRef(now), [now]);
  const [anchor, setAnchor] = useState(currentMonth);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const summary = useTicketGoalsSummary(anchor.year, anchor.month);
  const items = summary.data ?? EMPTY_ITEMS;
  const monthColumnLabel = monthName(anchor);

  function goToPreviousMonth() {
    setAnchor((current) => previousMonthOf(current));
  }

  const isNextMonthDisabled = isSameMonth(anchor, currentMonth);

  function goToNextMonth() {
    if (isNextMonthDisabled) return;
    setAnchor((current) => nextMonthOf(current));
  }

  const totals = useMemo(() => averageTicketGoals(items), [items]);

  return (
    <div className="flex flex-col gap-6">
      <ReportHeader page="ticket-promedio" guide="inline">
        <MonthNavigator
          label={formatMonthLabel(anchor)}
          onPrevious={goToPreviousMonth}
          onNext={goToNextMonth}
          nextDisabled={isNextMonthDisabled}
        />
        <Button type="button" variant="outline" size="sm" onClick={() => setIsModalOpen(true)} data-tour="goal-config">
          <Settings2 className="h-4 w-4" aria-hidden="true" />
          Configurar %
        </Button>
        <ExportExcelButton
          filename="ticket-promedio"
          disabled={summary.isLoading || items.length === 0}
          sheets={() => [
            {
              name: "Ticket promedio",
              rows: [
                ...items.map((item) => ({
                  Tienda: item.storeName,
                  [`${monthColumnLabel} ($)`]: money(item.actualAverageTicket),
                  "Meta ($)": money(item.targetAverageTicket),
                  "Diferencia ($)": money(item.difference),
                })),
                {
                  Tienda: "Promedio",
                  [`${monthColumnLabel} ($)`]: money(totals.actualAverageTicket),
                  "Meta ($)": money(totals.targetAverageTicket),
                  "Diferencia ($)": money(totals.difference),
                },
              ],
            },
          ]}
        />
      </ReportHeader>

      <AverageTicketKpis items={items} average={totals} isLoading={summary.isLoading} isError={summary.isError} />

      <GoalReachChart
        rows={items.map((item) => ({ key: item.posConfigId, storeName: item.storeName, actual: item.actualAverageTicket, target: item.targetAverageTicket, reachPercent: item.reachPercent }))}
        isLoading={summary.isLoading}
        emptyLabel="Sin tiendas activas."
        title="Ticket contra meta por tienda"
        description="Ticket promedio del mes contra la meta de cada tienda."
        actualLabel="Ticket promedio"
        targetLabel="Meta"
        formatValue={formatCurrency}
      />

      <AverageTicketStoreTable
        items={items}
        average={totals}
        monthColumnLabel={monthColumnLabel}
        monthLabel={formatMonthLabel(anchor)}
        isLoading={summary.isLoading}
        errorMessage={summary.isError ? (summary.error?.message ?? "error desconocido") : null}
      />

      <TicketGoalPercentModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        year={anchor.year}
        month={anchor.month}
        monthLabel={formatMonthLabel(anchor)}
        items={items}
      />
    </div>
  );
}
