"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Settings2 } from "lucide-react";
import { ReportHeader } from "@/features/page-guide/components/report-header";
import { MonthNavigator } from "@/components/filters/month-navigator";
import { ExportExcelButton } from "@/components/ui/export-excel-button";
import { pctOf } from "@/lib/export-helpers";
import { useGoalsSummary } from "../hooks/use-goals-summary";
import { GrowthPercentModal } from "./growth-percent-modal";
import { GoalReachChart } from "@/components/charts/goal-reach-chart";
import { formatInteger } from "@/lib/format";
import type { GoalSummaryItem } from "../types/goals.types";
import { totalTrafficGoals } from "../lib/traffic-goals-totals";
import { TrafficGoalsKpis } from "./traffic-goals-kpis";
import { TrafficGoalsStoreTable } from "./traffic-goals-store-table";

const MONTH_LABELS = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

const EMPTY_ITEMS: GoalSummaryItem[] = [];

// Tabla del módulo "Tráfico de tiendas": replica la hoja "Trafico de
// tiendas " del Excel original (ver plan-history). "Meta del mes" se
// deriva del total real del mes anterior + un % de crecimiento que se
// configura desde el modal (GrowthPercentModal) — nunca se captura como
// número fijo.
export function TrafficGoalsTable() {
  const now = useMemo(() => new Date(), []);
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1); // 1-12
  const [isModalOpen, setIsModalOpen] = useState(false);

  const summary = useGoalsSummary(year, month);
  const items = summary.data ?? EMPTY_ITEMS;
  const monthLabel = `${MONTH_LABELS[month - 1]} ${year}`;

  function goToPreviousMonth() {
    if (month === 1) {
      setYear((y) => y - 1);
      setMonth(12);
    } else {
      setMonth((m) => m - 1);
    }
  }

  const isNextMonthDisabled =
    year > now.getFullYear() || (year === now.getFullYear() && month > now.getMonth());

  function goToNextMonth() {
    if (isNextMonthDisabled) return;
    if (month === 12) {
      setYear((y) => y + 1);
      setMonth(1);
    } else {
      setMonth((m) => m + 1);
    }
  }

  const totals = useMemo(() => totalTrafficGoals(items), [items]);

  return (
    <div className="flex flex-col gap-6">
      <ReportHeader page="trafico-tiendas" guide="inline">
        <MonthNavigator
          label={monthLabel}
          onPrevious={goToPreviousMonth}
          onNext={goToNextMonth}
          nextDisabled={isNextMonthDisabled}
        />
        <Button type="button" variant="outline" size="sm" onClick={() => setIsModalOpen(true)} data-tour="goal-config">
          <Settings2 className="h-4 w-4" aria-hidden="true" />
          Configurar %
        </Button>
        <ExportExcelButton
          filename="trafico-de-tiendas"
          disabled={summary.isLoading || items.length === 0}
          sheets={() => [
            {
              name: "Tráfico de tiendas",
              rows: [
                ...items.map((item) => ({
                  Tienda: item.storeName,
                  "Visitas a la fecha": item.actualOrders,
                  "Meta del mes": item.targetOrders,
                  "Alcance %": pctOf(item.reachPercent),
                  "Visitas faltantes": item.missingOrders,
                  "Visitas diarias necesarias": item.dailyNeededOrders == null ? "" : Math.round(item.dailyNeededOrders),
                  "Proyección cierre de mes": Math.round(item.projectedOrders),
                  "% proyectado": pctOf(item.projectedReachPercent),
                })),
                {
                  Tienda: "Total mensual",
                  "Visitas a la fecha": totals.actualOrders,
                  "Meta del mes": totals.targetOrders,
                  "Alcance %": pctOf(totals.reachPercent),
                  "Visitas faltantes": totals.missingOrders,
                  "Visitas diarias necesarias": totals.dailyNeededOrders == null ? "" : Math.round(totals.dailyNeededOrders),
                  "Proyección cierre de mes": Math.round(totals.projectedOrders),
                  "% proyectado": pctOf(totals.projectedReachPercent),
                },
              ],
            },
          ]}
        />
      </ReportHeader>

      <TrafficGoalsKpis totals={totals} isLoading={summary.isLoading} isError={summary.isError} />

      <GoalReachChart
        rows={items.map((item) => ({ key: item.posConfigId, storeName: item.storeName, actual: item.actualOrders, target: item.targetOrders, reachPercent: item.reachPercent }))}
        isLoading={summary.isLoading}
        emptyLabel="Sin tiendas activas."
        title="Alcance de meta por tienda"
        description="Visitas a la fecha contra la meta del mes de cada tienda."
        actualLabel="Visitas a la fecha"
        targetLabel="Meta del mes"
        formatValue={formatInteger}
      />

      <TrafficGoalsStoreTable
        items={items}
        totals={totals}
        isLoading={summary.isLoading}
        errorMessage={summary.isError ? (summary.error?.message ?? "error desconocido") : null}
        monthLabel={monthLabel}
      />

      <GrowthPercentModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        year={year}
        month={month}
        monthLabel={monthLabel}
        items={items}
      />
    </div>
  );
}
