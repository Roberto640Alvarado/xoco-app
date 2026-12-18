"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Settings2 } from "lucide-react";
import { ReportHeader } from "@/features/page-guide/components/report-header";
import { MonthNavigator } from "@/components/filters/month-navigator";
import { ExportExcelButton } from "@/components/ui/export-excel-button";
import { money, pctOf, round2 } from "@/lib/export-helpers";
import {
  currentMonthRef,
  daysInMonthOf,
  monthLabel as formatMonthLabel,
  monthName,
  nextMonthOf,
  previousMonthOf,
  isSameMonth,
  type MonthRef,
} from "@/lib/month";
import { useWholesaleGoalsSummary } from "../hooks/use-wholesale-goals-summary";
import { useWholesaleClientTotals } from "../hooks/use-wholesale-client-totals";
import { WholesaleGoalPercentModal } from "./wholesale-goal-percent-modal";
import { GoalReachChart } from "@/components/charts/goal-reach-chart";
import { WholesaleKpis } from "./wholesale-kpis";
import { WholesaleClientTable } from "./wholesale-client-table";
import { totalWholesale } from "../lib/wholesale-totals";
import { WholesaleMonthComparisonChart } from "./wholesale-month-comparison-chart";
import { WholesaleBuyersTable } from "./wholesale-buyers-table";
import { formatCurrencyCompact } from "@/lib/format";
import type { WholesaleGoalSummaryItem } from "../types/wholesale-goals.types";

const EMPTY_ITEMS: WholesaleGoalSummaryItem[] = [];

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

// Mismo rango que usa el backend para "actualRevenue" (ver
// WholesaleGoalsService.getSummary, "hasta ayer" en el mes en curso) — se
// replica acá para que el desglose por comprador de abajo muestre
// EXACTAMENTE el mismo período que la tabla de Meta, y los totales
// cuadren entre ambas secciones. `null` cuando el mes en curso apenas
// empezó (hoy es el día 1: no hay "ayer" dentro de este mes todavía).
function actualRevenueDateRange(anchor: MonthRef, now: Date): { dateFrom: string; dateTo: string } | null {
  const dateFrom = `${anchor.year}-${pad2(anchor.month)}-01`;
  if (!isSameMonth(anchor, currentMonthRef(now))) {
    const lastDay = daysInMonthOf(anchor);
    return { dateFrom, dateTo: `${anchor.year}-${pad2(anchor.month)}-${pad2(lastDay)}` };
  }
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  if (yesterday.getMonth() + 1 !== anchor.month || yesterday.getFullYear() !== anchor.year) return null;
  return { dateFrom, dateTo: `${anchor.year}-${pad2(anchor.month)}-${pad2(yesterday.getDate())}` };
}

// Tabla del módulo "Ventas Mayoreo": mismo patrón que MonthlySalesTable
// (features/sales-goals/, "Venta Mensual"), pero por cliente de mayoreo
// fijo (Selectos, Operadora del Sur) en vez de por tienda — se pidió como
// módulo aparte porque son cuentas que facturan sin pasar por caja, no
// tiendas físicas. Agrega abajo el desglose "por comprador" que no tiene
// sentido en Venta Mensual (una tienda no tiene "compradores").
export function WholesaleMonthlyTable() {
  const now = useMemo(() => new Date(), []);
  const currentMonth = useMemo(() => currentMonthRef(now), [now]);
  const [anchor, setAnchor] = useState(currentMonth);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const summary = useWholesaleGoalsSummary(anchor.year, anchor.month);
  const items = summary.data ?? EMPTY_ITEMS;
  const monthColumnLabel = monthName(anchor);

  const previousMonth = useMemo(() => previousMonthOf(anchor), [anchor]);
  const previousSummary = useWholesaleGoalsSummary(previousMonth.year, previousMonth.month);
  const previousItems = previousSummary.data ?? EMPTY_ITEMS;

  const buyersRange = useMemo(() => actualRevenueDateRange(anchor, now), [anchor, now]);
  const buyerTotals = useWholesaleClientTotals(buyersRange?.dateFrom ?? null, buyersRange?.dateTo ?? null);
  const buyerItems = buyerTotals.data?.items ?? [];

  function goToPreviousMonth() {
    setAnchor((current) => previousMonthOf(current));
  }

  const isNextMonthDisabled = isSameMonth(anchor, currentMonth);

  function goToNextMonth() {
    if (isNextMonthDisabled) return;
    setAnchor((current) => nextMonthOf(current));
  }

  const totals = useMemo(() => totalWholesale(items), [items]);
  const previousRevenue = useMemo(() => previousItems.reduce((sum, item) => sum + item.actualRevenue, 0), [previousItems]);

  return (
    <div className="flex flex-col gap-6">
      <ReportHeader page="ventas-mayoreo" guide="inline">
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
          filename="ventas-mayoreo"
          disabled={summary.isLoading || items.length === 0}
          sheets={() => [
            {
              name: "Ventas mayoreo",
              rows: [
                ...items.map((item) => ({
                  Cliente: item.clientLabel,
                  [`${monthColumnLabel} ($)`]: money(item.actualRevenue),
                  "Meta ($)": money(item.targetRevenue),
                  "Alcance %": pctOf(item.reachPercent),
                  "Valor pendiente ($)": money(item.pendingValue),
                })),
                {
                  Cliente: "Total mayoreo",
                  [`${monthColumnLabel} ($)`]: money(totals.actualRevenue),
                  "Meta ($)": money(totals.targetRevenue),
                  "Alcance %": pctOf(totals.reachPercent),
                  "Valor pendiente ($)": money(totals.pendingValue),
                },
              ],
            },
            {
              name: "Por comprador",
              rows: buyerItems.flatMap((client) =>
                client.buyers.map((buyer) => ({
                  Cliente: client.clientLabel,
                  Comprador: buyer.partnerName,
                  Visitas: buyer.visits,
                  "Ingresos ($)": round2(buyer.amountTotal),
                }))
              ),
            },
          ]}
        />
      </ReportHeader>

      <WholesaleKpis
        totals={totals}
        previousRevenue={previousRevenue}
        previousMonthName={monthName(previousMonth).toLowerCase()}
        isLoading={summary.isLoading}
        isError={summary.isError}
        previousLoading={previousSummary.isLoading}
      />

      <GoalReachChart
        rows={items.map((item) => ({ key: item.clientKey, storeName: item.clientLabel, actual: item.actualRevenue, target: item.targetRevenue, reachPercent: item.reachPercent }))}
        isLoading={summary.isLoading}
        emptyLabel="Sin clientes de mayoreo configurados."
        title="Alcance de meta por cliente"
        description="Venta a la fecha contra la meta del mes de cada cliente de mayoreo."
        actualLabel="Venta a la fecha"
        targetLabel="Meta"
        formatValue={formatCurrencyCompact}
      />

      <WholesaleMonthComparisonChart
        currentItems={items}
        previousItems={previousItems}
        currentLabel={monthName(anchor)}
        previousLabel={monthName(previousMonth)}
        isLoading={summary.isLoading || previousSummary.isLoading}
        errorMessage={summary.error?.message ?? previousSummary.error?.message ?? null}
        emptyLabel="Sin clientes de mayoreo configurados."
      />

      <WholesaleClientTable
        items={items}
        totals={totals}
        monthColumnLabel={monthColumnLabel}
        monthLabel={formatMonthLabel(anchor)}
        isLoading={summary.isLoading}
        errorMessage={summary.isError ? (summary.error?.message ?? "error desconocido") : null}
      />

      {buyersRange == null ? (
        <div className="flex h-24 items-center justify-center rounded-2xl border border-border bg-card text-sm text-muted-foreground shadow-xs">
          Todavía no hay un día completo que mostrar en {monthColumnLabel.toLowerCase()}.
        </div>
      ) : (
        <WholesaleBuyersTable clients={buyerItems} isLoading={buyerTotals.isLoading} />
      )}

      <WholesaleGoalPercentModal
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
