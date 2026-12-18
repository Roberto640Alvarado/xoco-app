"use client";

import { useMemo, useState } from "react";
import { parseAsInteger, parseAsString, useQueryStates } from "nuqs";
import { AlertTriangle, DollarSign, ListOrdered, Package, Rows3 } from "lucide-react";
import { ReportHeader } from "@/features/page-guide/components/report-header";
import { ExportExcelButton } from "@/components/ui/export-excel-button";
import { StoreSelect } from "@/components/filters/store-select";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ComparisonStat } from "@/design-system/components/comparison-stat";
import { NoticeCard } from "@/design-system/components/notice-card";
import { SegmentedControl, type SegmentedOption } from "@/design-system/components/segmented-control";
import { formatCurrency, formatInteger } from "@/lib/format";
import { changePct, fileSlug, formatRange, round2, storeLabel } from "@/lib/export-helpers";
import { useProductComparison } from "../hooks/use-product-comparison";
import { useStores } from "../hooks/use-stores";
import { useVendedorStoreFilter } from "../hooks/use-vendedor-store-filter";
import type {
  ProductComparisonItem,
  ProductComparisonMetric,
  ProductComparisonPeriods,
  ProductComparisonSort,
} from "../types/sales.types";
import {
  computeChange,
  DEFAULT_COMPARISON_PRESET,
  formatPeriodLabel,
  isIsoDate,
  todayLocalIso,
  validatePeriods,
} from "../utils/comparison-periods";
import { PeriodComparisonFilter } from "./period-comparison-filter";
import { ProductComparisonTable } from "./product-comparison-table";
import { ProductComparisonChartCard } from "./product-comparison-chart-card";
import { RANKING_LIMIT_OPTIONS } from "./product-ranking-card";

const DEFAULT_LIMIT = 10;

const METRIC_OPTIONS: SegmentedOption<ProductComparisonMetric>[] = [
  { value: "quantity", label: "Unidades" },
  { value: "revenue", label: "Ingresos" },
];

const SORT_LABEL: Record<ProductComparisonSort, string> = {
  periodA: "Más vendidos en A",
  growth: "Mayor crecimiento",
  decline: "Mayor caída",
};

function sortItems(items: ProductComparisonItem[], sort: ProductComparisonSort, metric: ProductComparisonMetric) {
  const diff = (item: ProductComparisonItem) => item.periodA[metric] - item.periodB[metric];
  return [...items].sort((x, y) => {
    if (sort === "growth") return diff(y) - diff(x);
    if (sort === "decline") return diff(x) - diff(y);
    return y.periodA[metric] - x.periodA[metric] || y.periodB[metric] - x.periodB[metric];
  });
}

// Filtros en la URL (nuqs): un link compartido abre la misma comparación.
// `tienda` se ignora para el Vendedor — siempre ve la suya (y la API lo
// fuerza igual con scopedPosConfigId).
const URL_PARSERS = {
  aDesde: parseAsString,
  aHasta: parseAsString,
  bDesde: parseAsString,
  bHasta: parseAsString,
  tienda: parseAsInteger,
};

/**
 * Pantalla Productos → Comparación: compara, producto por producto, dos
 * períodos elegidos (por defecto el mes actual contra el anterior). Arriba
 * los totales de cada período, luego la gráfica del top elegido y, al final,
 * la tabla con todos los productos.
 */
export function ProductComparisonView() {
  const [today] = useState(todayLocalIso);
  const { data: stores, isLoading: storesLoading } = useStores();
  const { isVendedor, defaultPosConfigId } = useVendedorStoreFilter();
  const [query, setQuery] = useQueryStates(URL_PARSERS);

  const periods = useMemo<ProductComparisonPeriods>(() => {
    const { aDesde, aHasta, bDesde, bHasta } = query;
    if (isIsoDate(aDesde) && isIsoDate(aHasta) && isIsoDate(bDesde) && isIsoDate(bHasta)) {
      return { a: { dateFrom: aDesde, dateTo: aHasta }, b: { dateFrom: bDesde, dateTo: bHasta } };
    }
    return DEFAULT_COMPARISON_PRESET.periods(today);
  }, [query, today]);
  const periodsError = validatePeriods(periods);
  const posConfigId = isVendedor ? defaultPosConfigId : (query.tienda ?? undefined);

  const [metric, setMetric] = useState<ProductComparisonMetric>("quantity");
  const [sort, setSort] = useState<ProductComparisonSort>("periodA");
  const [limit, setLimit] = useState(DEFAULT_LIMIT);

  const comparison = useProductComparison(periods, posConfigId, !periodsError);
  const data = comparison.data;
  const items = useMemo(() => sortItems(data?.items ?? [], sort, metric), [data, sort, metric]);
  // Lo que queda tras el filtro de la tabla; null = aún no reportó (todo).
  const [filteredItems, setFilteredItems] = useState<ProductComparisonItem[] | null>(null);
  const exportItems = filteredItems ?? items;

  let labelA = formatPeriodLabel(periods.a, today);
  let labelB = formatPeriodLabel(periods.b, today);
  if (labelA === labelB) {
    labelA = `${labelA} (A)`;
    labelB = `${labelB} (B)`;
  }

  function changePeriods(next: ProductComparisonPeriods) {
    void setQuery({ aDesde: next.a.dateFrom, aHasta: next.a.dateTo, bDesde: next.b.dateFrom, bHasta: next.b.dateTo });
  }

  const isLoading = !periodsError && comparison.isLoading;
  const isError = comparison.isError;
  const totalsA = data?.periodA;
  const totalsB = data?.periodB;

  return (
    <div className="flex flex-col gap-6">
      <ReportHeader page="comparacion-productos" guide="inline">
        <PeriodComparisonFilter value={periods} onChange={changePeriods} />
        <StoreSelect
          stores={stores}
          isLoading={storesLoading}
          value={posConfigId}
          onChange={(tienda) => void setQuery({ tienda: tienda ?? null })}
          lockedToSingleStore={isVendedor}
        />
        <ExportExcelButton
          filename={`comparacion-de-productos-${fileSlug(storeLabel(posConfigId, stores))}`}
          disabled={isLoading || !data}
          sheets={() => {
            const qA = totalsA?.quantity ?? 0;
            const qB = totalsB?.quantity ?? 0;
            const rA = totalsA?.revenue ?? 0;
            const rB = totalsB?.revenue ?? 0;
            const pA = totalsA?.productCount ?? 0;
            const pB = totalsB?.productCount ?? 0;
            return [
              {
                name: "Resumen",
                rows: [
                  { Indicador: "Tienda", [labelA]: storeLabel(posConfigId, stores), [labelB]: storeLabel(posConfigId, stores), Cambio: "", "Cambio %": "" },
                  { Indicador: "Período", [labelA]: formatRange(periods.a.dateFrom, periods.a.dateTo), [labelB]: formatRange(periods.b.dateFrom, periods.b.dateTo), Cambio: "", "Cambio %": "" },
                  { Indicador: "Unidades", [labelA]: qA, [labelB]: qB, Cambio: qA - qB, "Cambio %": changePct(qA, qB) },
                  { Indicador: "Ingresos ($)", [labelA]: round2(rA), [labelB]: round2(rB), Cambio: round2(rA - rB), "Cambio %": changePct(rA, rB) },
                  { Indicador: "Productos vendidos", [labelA]: pA, [labelB]: pB, Cambio: pA - pB, "Cambio %": changePct(pA, pB) },
                ],
              },
              {
                name: "Productos",
                // Mismo orden y filtros que la tabla de la pantalla.
                rows: exportItems.map((item, index) => ({
                  "#": index + 1,
                  Producto: item.productName,
                  [`Unidades ${labelA}`]: item.periodA.quantity,
                  [`Unidades ${labelB}`]: item.periodB.quantity,
                  "Cambio unidades": item.periodA.quantity - item.periodB.quantity,
                  "Cambio unidades %": changePct(item.periodA.quantity, item.periodB.quantity),
                  [`Ingresos ${labelA} ($)`]: round2(item.periodA.revenue),
                  [`Ingresos ${labelB} ($)`]: round2(item.periodB.revenue),
                  "Cambio ingresos ($)": round2(item.periodA.revenue - item.periodB.revenue),
                  "Cambio ingresos %": changePct(item.periodA.revenue, item.periodB.revenue),
                })),
              },
            ];
          }}
        />
      </ReportHeader>

      {periodsError ? (
        <NoticeCard tone="warning" icon={AlertTriangle} title="Revisa los períodos" description={periodsError} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <ComparisonStat
            icon={Package}
            label="Unidades vendidas"
            value={formatInteger(totalsA?.quantity ?? 0)}
            compareValue={formatInteger(totalsB?.quantity ?? 0)}
            valueLabel={labelA}
            compareLabel={labelB}
            change={computeChange(totalsA?.quantity ?? 0, totalsB?.quantity ?? 0)}
            isLoading={isLoading}
            isError={isError}
          />
          <ComparisonStat
            icon={DollarSign}
            label="Ingresos"
            value={formatCurrency(totalsA?.revenue ?? 0)}
            compareValue={formatCurrency(totalsB?.revenue ?? 0)}
            valueLabel={labelA}
            compareLabel={labelB}
            change={computeChange(totalsA?.revenue ?? 0, totalsB?.revenue ?? 0)}
            isLoading={isLoading}
            isError={isError}
          />
          <ComparisonStat
            icon={ListOrdered}
            label="Productos distintos vendidos"
            value={formatInteger(totalsA?.productCount ?? 0)}
            compareValue={formatInteger(totalsB?.productCount ?? 0)}
            valueLabel={labelA}
            compareLabel={labelB}
            change={computeChange(totalsA?.productCount ?? 0, totalsB?.productCount ?? 0)}
            isLoading={isLoading}
            isError={isError}
          />
        </div>
      )}

      <ProductComparisonChartCard
        items={items.slice(0, limit)}
        metric={metric}
        labelA={labelA}
        labelB={labelB}
        isLoading={isLoading}
        errorMessage={periodsError ? null : comparison.error?.message}
        emptyLabel={periodsError ? "Corrige los períodos para ver la comparación" : "Sin ventas en ninguno de los dos períodos"}
        controls={
          <div className="flex flex-wrap items-center gap-2">
            <SegmentedControl ariaLabel="Medir por" options={METRIC_OPTIONS} value={metric} onChange={setMetric} />
            <Select value={sort} onValueChange={(next) => setSort(next as ProductComparisonSort)}>
              <SelectTrigger size="sm" className="w-[170px]" aria-label="Ordenar por">
                <SelectValue>{(raw: string) => SORT_LABEL[raw as ProductComparisonSort]}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(SORT_LABEL) as ProductComparisonSort[]).map((key) => (
                  <SelectItem key={key} value={key}>
                    {SORT_LABEL[key]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={String(limit)} onValueChange={(next) => setLimit(Number(next))}>
              <SelectTrigger size="sm" className="w-[96px]" aria-label="Cuántos productos mostrar">
                <SelectValue>{(raw: string) => `Top ${raw}`}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {RANKING_LIMIT_OPTIONS.map((option) => (
                  <SelectItem key={option} value={String(option)}>
                    Top {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        }
      />

      <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
        <div className="flex min-w-0 items-center gap-3 p-4 sm:p-5">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
            <Rows3 className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-foreground">Todos los productos</h2>
            <p className="mt-0.5 text-sm text-muted-foreground">Unidades e ingresos de cada período y su cambio.</p>
          </div>
        </div>
        <ProductComparisonTable
          items={items}
          labelA={labelA}
          labelB={labelB}
          isLoading={isLoading}
          onFilteredItemsChange={setFilteredItems}
          className="rounded-none border-0 border-t"
        />
      </section>
    </div>
  );
}
