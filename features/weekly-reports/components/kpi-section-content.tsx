"use client";

import { DollarSign, Receipt, ShoppingBag, Users } from "lucide-react";
import { AiChartView } from "@/design-system/components/ai-chart-view";
import { DayComparisonChart } from "@/design-system/components/day-comparison-chart";
import { ChangeIndicator } from "@/design-system/components/change-indicator";
import { GoalProgress } from "@/design-system/components/goal-progress";
import { InsightList } from "@/design-system/components/insight-list";
import { RankedBarList } from "@/design-system/components/ranked-bar-list";
import { SplitBar } from "@/design-system/components/split-bar";
import { TrendStat } from "@/design-system/components/trend-stat";
import { formatCurrency, formatInteger } from "@/lib/format";
import { dailyClientsTicketPoints, dailyRevenueChart } from "../lib/kpis-to-visuals";
import { buildWeekInsights, monthPace, remainingText } from "../lib/week-insights";
import type { MonthGoal, WeeklyReportKpis, WeeklyReportSection } from "../types/weekly-reports.types";

const FORMAT = { money: formatCurrency, integer: formatInteger };
const CASH_COLOR = "var(--color-chart-1)";
const OTHER_COLOR = "var(--color-chart-2)";

function goalProps(goal: MonthGoal | null, format: (value: number) => string) {
  return { actual: goal ? format(goal.actual) : "—", target: goal?.target != null ? format(goal.target) : null, reachPercent: goal?.reachPercent ?? null };
}

function Empty({ children }: { children: string }) {
  return <p className="text-sm text-muted-foreground">{children}</p>;
}

interface KpiSectionContentProps {
  kpis: WeeklyReportKpis;
  section: WeeklyReportSection;
}

/**
 * El contenido de UNA sección de números (sin su título): lo usan la
 * Pizarra (cada sección en su tarjeta, con su check) y la vista de la
 * tienda, así las dos muestran exactamente lo mismo. Necesita un contenedor
 * con `@container` arriba para acomodarse según el ancho.
 */
export function KpiSectionContent({ kpis, section }: KpiSectionContentProps) {
  const comparedTo = kpis.isWeekClosed ? "la semana pasada" : "la semana pasada (al mismo día)";

  switch (section) {
    case "resumen":
      return (
        <div className="grid gap-3 @lg:grid-cols-3">
          <TrendStat label="Venta" icon={DollarSign} value={formatCurrency(kpis.revenue.current)} changePercent={kpis.revenue.changePercent} previousValue={formatCurrency(kpis.revenue.previous)} comparedTo={comparedTo} />
          <TrendStat label="Órdenes (clientes)" icon={ShoppingBag} value={formatInteger(kpis.orders.current)} changePercent={kpis.orders.changePercent} previousValue={formatInteger(kpis.orders.previous)} comparedTo={comparedTo} />
          <TrendStat label="Ticket promedio" icon={Receipt} value={formatCurrency(kpis.averageTicket.current)} changePercent={kpis.averageTicket.changePercent} previousValue={formatCurrency(kpis.averageTicket.previous)} comparedTo={comparedTo} />
        </div>
      );

    case "destacados": {
      const insights = buildWeekInsights(kpis, FORMAT);
      return insights.length > 0 ? <InsightList items={insights} className="@xl:grid @xl:grid-cols-2 @xl:gap-2" /> : <Empty>Sin datos destacados esta semana.</Empty>;
    }

    case "metas": {
      const pace = monthPace(kpis.monthGoals);
      return (
        <div className="flex flex-col gap-2">
          <div className="grid gap-3 @lg:grid-cols-3">
            <GoalProgress label="Venta del mes" icon={DollarSign} expectedPercent={pace.expectedPercent} remaining={remainingText(kpis.monthGoals.sales, pace, formatCurrency)} {...goalProps(kpis.monthGoals.sales, formatCurrency)} />
            <GoalProgress label="Visitas del mes" icon={Users} expectedPercent={pace.expectedPercent} remaining={remainingText(kpis.monthGoals.visits, pace, formatInteger, false)} {...goalProps(kpis.monthGoals.visits, formatInteger)} />
            <GoalProgress label="Ticket promedio" icon={Receipt} {...goalProps(kpis.monthGoals.averageTicket, formatCurrency)} />
          </div>
          {kpis.monthGoals.isCurrentMonth && <p className="text-[11px] text-muted-foreground">El real del mes va hasta ayer. La rayita en la barra es dónde deberían ir hoy para llegar a la meta.</p>}
        </div>
      );
    }

    case "venta-diaria":
      // Sin título propio: ya lo lleva la sección.
      return <AiChartView chart={{ ...dailyRevenueChart(kpis), titulo: "" }} className="border-0 p-0 sm:p-0" />;

    case "clientes-ticket": {
      const points = dailyClientsTicketPoints(kpis);
      return (
        <div className="flex flex-col gap-6">
          <DayComparisonChart
            title="Clientes (órdenes) por día"
            points={points.orders}
            format={formatInteger}
            summary={<WeekTotal label="En la semana" comparison={kpis.orders} format={formatInteger} comparedTo={comparedTo} />}
          />
          <DayComparisonChart
            title="Ticket promedio por día"
            points={points.ticket}
            format={formatCurrency}
            shortFormat={(value) => `$${Math.round(value)}`}
            summary={<WeekTotal label="Promedio de la semana" comparison={kpis.averageTicket} format={formatCurrency} comparedTo={comparedTo} />}
          />
        </div>
      );
    }

    case "pagos": {
      const mix = kpis.paymentMix;
      if (!mix || mix.total <= 0) return <Empty>Sin pagos registrados en la semana.</Empty>;
      return (
        <div className="flex flex-col gap-3">
          <SplitBar
            segments={[
              { label: "Efectivo", value: mix.cash, valueLabel: formatCurrency(mix.cash), color: CASH_COLOR },
              { label: "Tarjetas y otros medios", value: mix.other, valueLabel: formatCurrency(mix.other), color: OTHER_COLOR },
            ]}
            totalLabel={formatCurrency(mix.total)}
          />
          {mix.methods && mix.methods.length > 0 && (
            <div className="flex flex-col gap-3 border-t border-border pt-3">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Por método de pago</p>
              <RankedBarList
                showRank={false}
                items={mix.methods.map((method) => ({
                  key: method.name,
                  label: method.name,
                  tag: method.isCash ? "Efectivo" : "Tarjeta / otro",
                  value: method.amount,
                  valueLabel: `${formatCurrency(method.amount)} · ${method.percent.toFixed(0)}%`,
                  detail: `${formatInteger(method.count)} ${method.count === 1 ? "pago" : "pagos"}`,
                  color: method.isCash ? CASH_COLOR : OTHER_COLOR,
                }))}
              />
            </div>
          )}
        </div>
      );
    }

    case "productos":
      return kpis.topProducts.length > 0 ? (
        <RankedBarList
          items={kpis.topProducts.map((product) => ({
            key: product.productId,
            label: product.productName,
            value: product.quantity,
            valueLabel: `${formatInteger(product.quantity)} u.`,
            detail: formatCurrency(product.revenue),
          }))}
        />
      ) : (
        <Empty>Sin productos vendidos en la semana.</Empty>
      );
  }
}

// "En la semana: 46 ▲ 5% · semana pasada 44": el total arriba de cada gráfica.
function WeekTotal({ label, comparison, format, comparedTo }: { label: string; comparison: WeeklyReportKpis["orders"]; format: (value: number) => string; comparedTo: string }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
      {label}: <span className="font-semibold text-foreground tabular-nums">{format(comparison.current)}</span>
      <ChangeIndicator diff={comparison.current - comparison.previous} pct={comparison.changePercent === null ? null : comparison.changePercent / 100} />
      <span className="tabular-nums">
        {comparedTo.charAt(0).toUpperCase() + comparedTo.slice(1)}: {format(comparison.previous)}
      </span>
    </span>
  );
}
