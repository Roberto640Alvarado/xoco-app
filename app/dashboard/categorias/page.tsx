"use client";

import { useMemo, useState } from "react";
import { Tags } from "lucide-react";
import { SalesFiltersBar } from "@/features/sales/components/sales-filters";
import { ExportExcelButton } from "@/components/ui/export-excel-button";
import { ChartErrorState } from "@/components/ui/chart-error-state";
import { ChartSkeleton } from "@/components/ui/chart-skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SegmentedControl, type SegmentedOption } from "@/design-system/components/segmented-control";
import { ProductRankingCard, RANKING_LIMIT_OPTIONS, type RankedProduct } from "@/features/sales/components/product-ranking-card";
import { useProductRankingByCategory } from "@/features/sales/hooks/use-product-ranking-by-category";
import { formatCurrency, formatInteger, formatKg, isoDateDaysAgo, todayIsoDate } from "@/lib/format";
import { useVendedorStoreFilter } from "@/features/sales/hooks/use-vendedor-store-filter";
import { useStores } from "@/features/sales/hooks/use-stores";
import { fetchProductRankingByCategory } from "@/features/sales/api/sales.api";
import { fileSlug, formatRange, infoRows, round2, round3, sharePct, storeLabel } from "@/lib/export-helpers";
import type { CategoryProduct, CategoryProductMetric, SalesFilters } from "@/features/sales/types/sales.types";

const DEFAULT_LIMIT = 10;
// Para el Excel se piden todos los productos de cada categoría.
const EXPORT_LIMIT = 1000;

// "Por dinero" ordena y muestra ingresos ($, comparable entre un producto
// por pieza y uno a granel); "Por unidad" ordena y muestra la cantidad en la
// unidad propia de cada producto (u/Kg — ver CategoryProduct.unit). Las
// categorías siempre quedan ordenadas por ingresos; esto solo cambia el
// orden y el valor de los PRODUCTOS dentro de cada una.
const METRIC_OPTIONS: SegmentedOption<CategoryProductMetric>[] = [
  { value: "revenue", label: "Por dinero" },
  { value: "quantity", label: "Por unidad" },
];

// "0.5" + "kg" -> "0.5 kg"; "12" + "unidad" -> "12 u".
function formatQuantity(quantity: number, unit: CategoryProduct["unit"]): string {
  return unit === "kg" ? formatKg(quantity) : `${formatInteger(quantity)} u`;
}

function toRanked(products: CategoryProduct[], metric: CategoryProductMetric): RankedProduct[] {
  return products.map((product) => {
    const money = formatCurrency(product.revenue);
    const amount = formatQuantity(product.quantity, product.unit);
    return metric === "revenue"
      ? { id: product.productId, name: product.productName, value: product.revenue, valueText: money, secondaryText: amount }
      : { id: product.productId, name: product.productName, value: product.quantity, valueText: amount, secondaryText: money };
  });
}

// Top de productos por categoría (ver plan-history/2026-09-12-top-productos-
// por-categoria.md). Diseño de Visitas: encabezado compacto, una barra con
// el orden y el Top, y una card por categoría (Gráfica / Tabla).
export default function CategoriasPage() {
  const { defaultPosConfigId } = useVendedorStoreFilter();
  const { data: stores } = useStores();
  const [filters, setFilters] = useState<SalesFilters>({
    dateFrom: isoDateDaysAgo(29),
    dateTo: todayIsoDate(),
    posConfigId: defaultPosConfigId,
  });
  const [limit, setLimit] = useState(DEFAULT_LIMIT);
  const [metric, setMetric] = useState<CategoryProductMetric>("revenue");

  const categories = useProductRankingByCategory(filters, limit, "desc", metric);
  const data = useMemo(() => categories.data ?? [], [categories.data]);

  const valueLabel = metric === "revenue" ? "Ingresos" : "Cantidad";
  const secondaryLabel = metric === "revenue" ? "Cantidad" : "Ingresos";

  return (
    <div className="flex flex-col gap-6">
      <SalesFiltersBar
        page="categorias"
        guide="inline"
        filters={filters}
        onChange={setFilters}
        actions={
          <ExportExcelButton
            filename={`productos-por-categoria-${fileSlug(storeLabel(filters.posConfigId, stores))}`}
            disabled={categories.isLoading || data.length === 0}
            sheets={async () => {
              // Todos los productos de cada categoría (no solo el Top de pantalla), por ingresos.
              const all = await fetchProductRankingByCategory(filters, EXPORT_LIMIT, "desc", "revenue");
              const totals = all.map((category) => ({
                category,
                revenue: category.products.reduce((sum, product) => sum + product.revenue, 0),
              }));
              const grandTotal = totals.reduce((sum, item) => sum + item.revenue, 0);
              const productRow = (product: CategoryProduct, index: number, categoryRevenue: number) => ({
                "#": index + 1,
                Producto: product.productName,
                "Ingresos ($)": round2(product.revenue),
                Cantidad: product.unit === "kg" ? round3(product.quantity) : product.quantity,
                Unidad: product.unit === "kg" ? "Kg" : "u",
                "% de la categoría": sharePct(product.revenue, categoryRevenue),
              });
              return [
                {
                  name: "Resumen",
                  rows: [
                    ...infoRows([
                      ["Reporte", "Productos por categoría (venta de caja)"],
                      ["Período", formatRange(filters.dateFrom, filters.dateTo)],
                      ["Tienda", storeLabel(filters.posConfigId, stores)],
                      ["Ingresos totales ($)", round2(grandTotal)],
                    ]),
                  ],
                },
                {
                  name: "Categorías",
                  rows: totals.map(({ category, revenue }, index) => ({
                    "#": index + 1,
                    Categoría: category.categoryName,
                    Productos: category.products.length,
                    "Ingresos ($)": round2(revenue),
                    "% del total": sharePct(revenue, grandTotal),
                  })),
                },
                {
                  name: "Todos los productos",
                  rows: totals.flatMap(({ category, revenue }) =>
                    category.products.map((product, index) => ({ Categoría: category.categoryName, ...productRow(product, index, revenue) })),
                  ),
                },
                ...totals.map(({ category, revenue }) => ({
                  name: category.categoryName,
                  rows: category.products.map((product, index) => productRow(product, index, revenue)),
                })),
              ];
            }}
          />
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {categories.isLoading ? "Cargando categorías…" : `${data.length} ${data.length === 1 ? "categoría" : "categorías"}, de la que más vende a la que menos`}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl ariaLabel="Ordenar productos por" options={METRIC_OPTIONS} value={metric} onChange={setMetric} />
          <Select value={String(limit)} onValueChange={(next) => setLimit(Number(next))}>
            <SelectTrigger size="sm" className="w-[104px]" aria-label="Productos por categoría">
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
      </div>

      {categories.isLoading ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {[0, 1].map((index) => (
            <div key={index} className="rounded-2xl border border-border bg-card p-5 shadow-xs">
              <ChartSkeleton height={320} />
            </div>
          ))}
        </div>
      ) : categories.error ? (
        <div className="rounded-2xl border border-border bg-card shadow-xs">
          <ChartErrorState message={categories.error.message} />
        </div>
      ) : data.length === 0 ? (
        <div className="flex h-40 items-center justify-center rounded-2xl border border-border bg-card text-sm text-muted-foreground shadow-xs">
          Sin ventas en el rango seleccionado
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {data.map((category) => (
            <ProductRankingCard
              key={category.categoryId}
              icon={Tags}
              title={category.categoryName}
              description={metric === "revenue" ? "Sus productos con más ingresos en el rango." : "Sus productos con más unidades (o Kg) vendidas en el rango."}
              items={toRanked(category.products, metric)}
              valueLabel={valueLabel}
              secondaryLabel={secondaryLabel}
              isLoading={false}
              emptyLabel="Sin productos vendidos en el rango seleccionado"
            />
          ))}
        </div>
      )}
    </div>
  );
}
