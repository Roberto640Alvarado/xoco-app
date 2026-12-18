"use client";

import { useMemo, useState } from "react";
import { Calculator, DollarSign, Receipt, Wallet } from "lucide-react";
import { SalesFiltersBar } from "@/features/sales/components/sales-filters";
import { ExportExcelButton } from "@/components/ui/export-excel-button";
import { KpiCard } from "@/design-system/components/kpi-card";
import { DailyTrendCard } from "@/features/sales/components/daily-trend-card";
import { DailySalesTable } from "@/features/sales/components/daily-sales-table";
import { useDailySummary } from "@/features/sales/hooks/use-daily-summary";
import { formatCurrency, formatCurrencyCompact, formatInteger, formatPercent, isoDateDaysAgo, todayIsoDate } from "@/lib/format";
import { useVendedorStoreFilter } from "@/features/sales/hooks/use-vendedor-store-filter";
import { useStores } from "@/features/sales/hooks/use-stores";
import { fileSlug, round2, storeLabel } from "@/lib/export-helpers";
import type { SalesFilters } from "@/features/sales/types/sales.types";

// Ventas › Resumen. Diseño de Visitas: encabezado compacto, tarjetas,
// tendencia diaria con promedio y la tabla por día.
export default function DashboardPage() {
  const { defaultPosConfigId } = useVendedorStoreFilter();
  const { data: stores } = useStores();
  const [filters, setFilters] = useState<SalesFilters>({
    dateFrom: isoDateDaysAgo(29),
    dateTo: todayIsoDate(),
    posConfigId: defaultPosConfigId,
  });

  const dailySummary = useDailySummary(filters);
  const data = useMemo(() => dailySummary.data ?? [], [dailySummary.data]);

  const totals = useMemo(() => {
    const totalRevenue = data.reduce((sum, point) => sum + point.totalRevenue, 0);
    const totalTax = data.reduce((sum, point) => sum + point.totalTax, 0);
    const totalOrders = data.reduce((sum, point) => sum + point.orderCount, 0);
    const daysWithSales = data.filter((point) => point.totalRevenue > 0).length;
    return {
      totalRevenue,
      totalTax,
      totalOrders,
      netRevenue: totalRevenue - totalTax,
      averageSale: totalOrders > 0 ? totalRevenue / totalOrders : 0,
      averagePerDay: daysWithSales > 0 ? totalRevenue / daysWithSales : 0,
      daysWithSales,
    };
  }, [data]);

  const state = { isLoading: dailySummary.isLoading, isError: dailySummary.isError };

  return (
    <div className="flex flex-col gap-6">
      <SalesFiltersBar
        page="resumen"
        guide="inline"
        filters={filters}
        onChange={setFilters}
        actions={
          <ExportExcelButton
            filename={`resumen-ventas-${fileSlug(storeLabel(filters.posConfigId, stores))}`}
            disabled={dailySummary.isLoading || data.length === 0}
            sheets={() => [
              {
                name: "Venta diaria",
                rows: data.map((point) => ({
                  Fecha: point.date,
                  Órdenes: point.orderCount,
                  "Ingresos brutos ($)": round2(point.totalRevenue),
                  "Impuestos ($)": round2(point.totalTax),
                  "Ingresos netos ($)": round2(point.totalRevenue - point.totalTax),
                  "Ticket promedio ($)": point.orderCount > 0 ? round2(point.totalRevenue / point.orderCount) : "",
                })),
              },
            ]}
          />
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <KpiCard
          label="Ingresos totales"
          icon={DollarSign}
          value={formatCurrency(totals.totalRevenue)}
          footnote={`${formatInteger(totals.totalOrders)} órdenes en ${totals.daysWithSales} días`}
          {...state}
        />
        <KpiCard
          label="Impuestos (IVA)"
          icon={Receipt}
          value={formatCurrency(totals.totalTax)}
          footnote={totals.totalRevenue > 0 ? `${formatPercent(totals.totalTax / totals.totalRevenue)} de los ingresos` : "Sin ventas en el rango"}
          {...state}
        />
        <KpiCard label="Ingresos netos" icon={Wallet} value={formatCurrency(totals.netRevenue)} footnote="Ingresos sin IVA" {...state} />
        <KpiCard label="Venta promedio" icon={Calculator} value={formatCurrency(totals.averageSale)} footnote="Por orden" {...state} />
      </div>

      <DailyTrendCard
        data={data}
        metricKey="totalRevenue"
        seriesLabel="Ventas"
        title="Ventas por día"
        description="Ingresos brutos de cada día"
        icon={DollarSign}
        formatValue={formatCurrency}
        formatAxisValue={formatCurrencyCompact}
        average={totals.averagePerDay}
        emptyLabel="Sin ventas en el rango seleccionado"
        isLoading={dailySummary.isLoading}
        errorMessage={dailySummary.error?.message}
      />

      <DailySalesTable data={data} isLoading={dailySummary.isLoading} />
    </div>
  );
}
