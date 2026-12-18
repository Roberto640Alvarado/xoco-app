"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Settings2 } from "lucide-react";
import { ReportHeader } from "@/features/page-guide/components/report-header";
import { MonthNavigator } from "@/components/filters/month-navigator";
import { ExportExcelButton } from "@/components/ui/export-excel-button";
import { money, pctOf } from "@/lib/export-helpers";
import { currentMonthRef, monthLabel as formatMonthLabel, monthName, nextMonthOf, previousMonthOf, isSameMonth } from "@/lib/month";
import { useSalesGoalsSummary } from "../hooks/use-sales-goals-summary";
import { SalesGoalPercentModal } from "./sales-goal-percent-modal";
import { GoalReachChart } from "@/components/charts/goal-reach-chart";
import { formatCurrencyCompact } from "@/lib/format";
import type { SalesGoalSummaryItem } from "../types/sales-goals.types";
import { daysLeftIncludingToday, totalSalesGoals } from "../lib/sales-goals-totals";
import { MonthlySalesKpis } from "./monthly-sales-kpis";
import { MonthlySalesStoreTable } from "./monthly-sales-store-table";

const EMPTY_ITEMS: SalesGoalSummaryItem[] = [];

// Tabla del módulo "Venta Mensual": réplica de la hoja de venta del Excel
// original (ver plan-history) — [Mes] / Meta / Alcance / Valor Pendiente.
// Mismo patrón que TrafficGoalsTable (features/goals/), pero con la meta
// en dólares y su propio % de crecimiento (SalesGoalPercentModal).
export function MonthlySalesTable() {
  const now = useMemo(() => new Date(), []);
  const currentMonth = useMemo(() => currentMonthRef(now), [now]);
  const [anchor, setAnchor] = useState(currentMonth);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const summary = useSalesGoalsSummary(anchor.year, anchor.month);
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

  const totals = useMemo(() => totalSalesGoals(items), [items]);
  const daysLeft = daysLeftIncludingToday(anchor, now, isSameMonth(anchor, currentMonth));

  return (
    <div className="flex flex-col gap-6">
      <ReportHeader page="venta-mensual" guide="inline">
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
          filename="venta-mensual"
          disabled={summary.isLoading || items.length === 0}
          sheets={() => [
            {
              name: "Venta mensual",
              rows: [
                ...items.map((item) => ({
                  Tienda: item.storeName,
                  [`${monthColumnLabel} ($)`]: money(item.actualRevenue),
                  "Meta ($)": money(item.targetRevenue),
                  "Alcance %": pctOf(item.reachPercent),
                  "Valor pendiente ($)": money(item.pendingValue),
                })),
                {
                  Tienda: "Total mensual",
                  [`${monthColumnLabel} ($)`]: money(totals.actualRevenue),
                  "Meta ($)": money(totals.targetRevenue),
                  "Alcance %": pctOf(totals.reachPercent),
                  "Valor pendiente ($)": money(totals.pendingValue),
                },
              ],
            },
          ]}
        />
      </ReportHeader>

      <MonthlySalesKpis totals={totals} daysLeft={daysLeft} isLoading={summary.isLoading} isError={summary.isError} />

      <GoalReachChart
        rows={items.map((item) => ({ key: item.posConfigId, storeName: item.storeName, actual: item.actualRevenue, target: item.targetRevenue, reachPercent: item.reachPercent }))}
        isLoading={summary.isLoading}
        emptyLabel="Sin tiendas activas."
        title="Alcance de meta por tienda"
        description="Venta a la fecha contra la meta del mes de cada tienda."
        actualLabel="Venta a la fecha"
        targetLabel="Meta"
        formatValue={formatCurrencyCompact}
      />

      <MonthlySalesStoreTable
        items={items}
        totals={totals}
        monthColumnLabel={monthColumnLabel}
        monthLabel={formatMonthLabel(anchor)}
        isLoading={summary.isLoading}
        errorMessage={summary.isError ? (summary.error?.message ?? "error desconocido") : null}
      />

      <SalesGoalPercentModal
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
