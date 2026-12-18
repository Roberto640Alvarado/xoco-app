"use client";

import { useMemo, useState } from "react";
import { SalesFiltersBar } from "@/features/sales/components/sales-filters";
import { ExportExcelButton } from "@/components/ui/export-excel-button";
import { useDailySummary } from "@/features/sales/hooks/use-daily-summary";
import { formatInteger, isoDateDaysAgo, todayIsoDate } from "@/lib/format";
import { useVendedorStoreFilter } from "@/features/sales/hooks/use-vendedor-store-filter";
import { useStores } from "@/features/sales/hooks/use-stores";
import { fileSlug, round2, storeLabel } from "@/lib/export-helpers";
import { VisitsKpis } from "@/features/visits/components/visits-kpis";
import { DailyTrendCard } from "@/features/sales/components/daily-trend-card";
import { VisitsDailyTable } from "@/features/visits/components/visits-daily-table";
import { summarizeVisits } from "@/features/visits/lib/visits-summary";
import type { SalesFilters } from "@/features/sales/types/sales.types";

// Visitas se mide por la cantidad de órdenes de la tienda (ver plan-history) —
// reutiliza la misma serie de /sales/daily-summary que Ventas, cambiando solo
// el metricKey a orderCount. Diseño E: tarjetas, área con promedio y tabla diaria.
export default function VisitasPage() {
  const { defaultPosConfigId } = useVendedorStoreFilter();
  const { data: stores } = useStores();
  const [filters, setFilters] = useState<SalesFilters>({
    dateFrom: isoDateDaysAgo(29),
    dateTo: todayIsoDate(),
    posConfigId: defaultPosConfigId,
  });

  const dailySummary = useDailySummary(filters);
  const data = useMemo(() => dailySummary.data ?? [], [dailySummary.data]);
  const summary = useMemo(() => summarizeVisits(data), [data]);

  return (
    <div className="flex flex-col gap-6">
      <SalesFiltersBar
        page="visitas"
        guide="inline"
        filters={filters}
        onChange={setFilters}
        actions={
          <ExportExcelButton
            filename={`visitas-${fileSlug(storeLabel(filters.posConfigId, stores))}`}
            disabled={dailySummary.isLoading || data.length === 0}
            sheets={() => [
              {
                name: "Visitas por día",
                rows: data.map((point) => ({
                  Fecha: point.date,
                  Visitas: point.orderCount,
                  "Venta en caja ($)": round2(point.totalRevenue),
                  "Ticket promedio ($)": point.orderCount > 0 ? round2(point.totalRevenue / point.orderCount) : "",
                })),
              },
            ]}
          />
        }
      />

      <VisitsKpis summary={summary} isLoading={dailySummary.isLoading} isError={dailySummary.isError} />

      <DailyTrendCard
        data={data}
        metricKey="orderCount"
        seriesLabel="Visitas"
        title="Visitas por día"
        description="Cantidad de órdenes"
        formatValue={formatInteger}
        emptyLabel="Sin visitas en el rango seleccionado"
        average={summary.average}
        isLoading={dailySummary.isLoading}
        errorMessage={dailySummary.error?.message}
      />

      <VisitsDailyTable
        data={data}
        bestDate={summary.best?.date ?? null}
        isLoading={dailySummary.isLoading}
      />
    </div>
  );
}
