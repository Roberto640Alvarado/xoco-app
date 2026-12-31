"use client";

import { useMemo, useState } from "react";
import { ReportHeader } from "@/features/page-guide/components/report-header";
import { MonthNavigator } from "@/components/filters/month-navigator";
import { ExportExcelButton } from "@/components/ui/export-excel-button";
import { money, pctOf } from "@/lib/export-helpers";
import {
  currentMonthRef,
  monthLabel as formatMonthLabel,
  monthName,
  nextMonthOf,
  previousMonthOf,
  isSameMonth,
} from "@/lib/month";
import { useGoalsSummary } from "@/features/goals/hooks/use-goals-summary";
import { useSalesGoalsSummary } from "@/features/sales-goals/hooks/use-sales-goals-summary";
import { useTicketGoalsSummary } from "@/features/ticket-goals/hooks/use-ticket-goals-summary";
import { formatCurrency, formatInteger } from "@/lib/format";
import { averageTicketOrNull, buildSection, sumOrNull } from "../lib/aggregate";
import { DollarSign, Footprints, Receipt } from "lucide-react";
import { MonthCloseSectionCard } from "./month-close-section";
import { MonthCloseSummaryTable } from "./month-close-summary-table";
import type { MonthCloseSection } from "../lib/aggregate";

// Vista principal de "Cierre del mes": para el mes seleccionado ("ancla"
// = Cierre), muestra 3 secciones apiladas (Tráfico / Venta / Ticket
// Promedio) comparando el cierre del mes seleccionado contra el mes
// anterior y contra el mismo mes del año pasado, junto con la meta y el alcance ya configurados en
// los 3 módulos de metas (Tráfico de tiendas / Venta Mensual / Ticket
// Promedio). Es un módulo de solo lectura: no agrega ni un modelo ni un
// endpoint nuevo en xoco-api — reutiliza directamente los hooks de esos
// 3 módulos (a diferencia de la familia Tráfico Diario/Venta
// Diaria/Ticket Detallado, que deliberadamente duplica su lógica de
// fetch, este módulo depende A PROPÓSITO de esos 3 para no desalinearse
// nunca de "las metas respectivas" que el usuario pidió reflejar aquí).
export function MonthCloseView() {
  const now = useMemo(() => new Date(), []);
  const currentMonth = useMemo(() => currentMonthRef(now), [now]);
  const [anchor, setAnchor] = useState(currentMonth);
  const prev = useMemo(() => previousMonthOf(anchor), [anchor]);
  // Mismo mes del año pasado (ej. Diciembre 2025 para el cierre de Diciembre 2026).
  const lastYear = useMemo(() => ({ year: anchor.year - 1, month: anchor.month }), [anchor]);

  function goToPreviousMonth() {
    setAnchor((current) => previousMonthOf(current));
  }

  const isNextMonthDisabled = isSameMonth(anchor, currentMonth);

  function goToNextMonth() {
    if (isNextMonthDisabled) return;
    setAnchor((current) => nextMonthOf(current));
  }

  // Tráfico: /goals/summary del mes ancla ya trae "previousMonthActualOrders"
  // por tienda, no hace falta una segunda llamada.
  const goalsAnchor = useGoalsSummary(anchor.year, anchor.month);

  // Venta y Ticket no traen el mes anterior en la respuesta (a diferencia
  // de Tráfico) — se pide dos veces, una por cada mes.
  const salesAnchor = useSalesGoalsSummary(anchor.year, anchor.month);
  const salesPrev = useSalesGoalsSummary(prev.year, prev.month);
  const ticketAnchor = useTicketGoalsSummary(anchor.year, anchor.month);
  const ticketPrev = useTicketGoalsSummary(prev.year, prev.month);

  // Las mismas 3 consultas, para el mismo mes del año pasado (los reales
  // salen de Odoo aunque ese mes no tuviera metas).
  const goalsLastYear = useGoalsSummary(lastYear.year, lastYear.month);
  const salesLastYear = useSalesGoalsSummary(lastYear.year, lastYear.month);
  const ticketLastYear = useTicketGoalsSummary(lastYear.year, lastYear.month);

  const trafficSection = useMemo(() => {
    const items = goalsAnchor.data ?? [];
    const previousTotal = items.length > 0 ? items.reduce((sum, item) => sum + item.previousMonthActualOrders, 0) : null;
    const closeTotal = items.length > 0 ? items.reduce((sum, item) => sum + item.actualOrders, 0) : null;
    const target = sumOrNull(items.map((item) => item.targetOrders));
    const lastYearItems = goalsLastYear.data ?? [];
    const lastYearTotal = lastYearItems.length > 0 ? lastYearItems.reduce((sum, item) => sum + item.actualOrders, 0) : null;
    return buildSection(previousTotal, closeTotal, target, lastYearTotal);
  }, [goalsAnchor.data, goalsLastYear.data]);

  const salesSection = useMemo(() => {
    const anchorItems = salesAnchor.data ?? [];
    const prevItems = salesPrev.data ?? [];
    const previousTotal = prevItems.length > 0 ? prevItems.reduce((sum, item) => sum + item.actualRevenue, 0) : null;
    const closeTotal = anchorItems.length > 0 ? anchorItems.reduce((sum, item) => sum + item.actualRevenue, 0) : null;
    const target = sumOrNull(anchorItems.map((item) => item.targetRevenue));
    const lastYearItems = salesLastYear.data ?? [];
    const lastYearTotal = lastYearItems.length > 0 ? lastYearItems.reduce((sum, item) => sum + item.actualRevenue, 0) : null;
    return buildSection(previousTotal, closeTotal, target, lastYearTotal);
  }, [salesAnchor.data, salesPrev.data, salesLastYear.data]);

  const ticketSection = useMemo(() => {
    const anchorItems = ticketAnchor.data ?? [];
    const prevItems = ticketPrev.data ?? [];
    // Promedio simple entre las tiendas que vendieron (igual que la fila
    // "Promedio" de Ticket Promedio) — no una suma, un ticket no se suma.
    const previousTotal = averageTicketOrNull(prevItems.map((item) => item.actualAverageTicket));
    const closeTotal = averageTicketOrNull(anchorItems.map((item) => item.actualAverageTicket));
    const target = averageTicketOrNull(anchorItems.map((item) => item.targetAverageTicket));
    const lastYearTotal = averageTicketOrNull((ticketLastYear.data ?? []).map((item) => item.actualAverageTicket));
    return buildSection(previousTotal, closeTotal, target, lastYearTotal);
  }, [ticketAnchor.data, ticketPrev.data, ticketLastYear.data]);

  const previousMonthLabel = monthName(prev);
  const closeMonthLabel = `Cierre ${monthName(anchor)}`;
  const growthColumnLabel = `Crecimiento o decrecimiento vs ${previousMonthLabel}`;
  const lastYearLabel = `${monthName(anchor)} ${lastYear.year}`;
  const yearGrowthColumnLabel = `Crecimiento o decrecimiento vs ${lastYearLabel}`;

  function sectionRow(label: string, section: MonthCloseSection) {
    return {
      Sección: label,
      [previousMonthLabel]: money(section.previousTotal),
      [closeMonthLabel]: money(section.closeTotal),
      [`${growthColumnLabel} %`]: pctOf(section.growthPercent),
      [lastYearLabel]: money(section.lastYearTotal),
      [`${yearGrowthColumnLabel} %`]: pctOf(section.yearGrowthPercent),
      Meta: money(section.target),
      "Alcance %": pctOf(section.reachPercent),
    };
  }

  return (
    <div className="flex flex-col gap-6">
      <ReportHeader page="cierre-mes" guide="inline">
        <MonthNavigator
          label={formatMonthLabel(anchor)}
          onPrevious={goToPreviousMonth}
          onNext={goToNextMonth}
          nextDisabled={isNextMonthDisabled}
        />
        <ExportExcelButton
          filename="cierre-de-mes"
          disabled={goalsAnchor.isLoading || salesAnchor.isLoading || ticketAnchor.isLoading}
          sheets={() => [
            {
              name: "Cierre de mes",
              rows: [
                sectionRow("Tráfico", trafficSection),
                sectionRow("Venta", salesSection),
                sectionRow("Ticket Promedio", ticketSection),
              ],
            },
          ]}
        />
      </ReportHeader>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <MonthCloseSectionCard
          title="Tráfico"
          icon={Footprints}
          previousMonthLabel={previousMonthLabel}
          lastYearLabel={lastYearLabel}
          closeMonthLabel={closeMonthLabel}
          section={trafficSection}
          isLoading={goalsAnchor.isLoading || goalsLastYear.isLoading}
          isError={goalsAnchor.isError}
          errorMessage={goalsAnchor.error?.message}
          formatValue={formatInteger}
        />
        <MonthCloseSectionCard
          title="Venta"
          icon={DollarSign}
          previousMonthLabel={previousMonthLabel}
          lastYearLabel={lastYearLabel}
          closeMonthLabel={closeMonthLabel}
          section={salesSection}
          isLoading={salesAnchor.isLoading || salesPrev.isLoading || salesLastYear.isLoading}
          isError={salesAnchor.isError || salesPrev.isError}
          errorMessage={salesAnchor.error?.message ?? salesPrev.error?.message}
          formatValue={formatCurrency}
        />
        <MonthCloseSectionCard
          title="Ticket promedio"
          icon={Receipt}
          previousMonthLabel={previousMonthLabel}
          lastYearLabel={lastYearLabel}
          closeMonthLabel={closeMonthLabel}
          section={ticketSection}
          isLoading={ticketAnchor.isLoading || ticketPrev.isLoading || ticketLastYear.isLoading}
          isError={ticketAnchor.isError || ticketPrev.isError}
          errorMessage={ticketAnchor.error?.message ?? ticketPrev.error?.message}
          formatValue={formatCurrency}
        />
      </div>

      <MonthCloseSummaryTable
        rows={[
          { label: "Tráfico", section: trafficSection, formatValue: formatInteger },
          { label: "Venta", section: salesSection, formatValue: formatCurrency },
          { label: "Ticket promedio", section: ticketSection, formatValue: formatCurrency },
        ]}
        previousMonthLabel={previousMonthLabel}
        closeMonthLabel={closeMonthLabel}
        growthColumnLabel={growthColumnLabel}
        lastYearLabel={lastYearLabel}
        yearGrowthColumnLabel={yearGrowthColumnLabel}
        isLoading={
          goalsAnchor.isLoading ||
          goalsLastYear.isLoading ||
          salesAnchor.isLoading ||
          salesPrev.isLoading ||
          salesLastYear.isLoading ||
          ticketAnchor.isLoading ||
          ticketPrev.isLoading ||
          ticketLastYear.isLoading
        }
      />
    </div>
  );
}
