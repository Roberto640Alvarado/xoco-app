"use client";

import { useMemo, useState } from "react";
import { ArrowDownWideNarrow, ArrowUpWideNarrow, Scale, Weight } from "lucide-react";
import { SalesFiltersBar } from "@/features/sales/components/sales-filters";
import { ExportExcelButton } from "@/components/ui/export-excel-button";
import { ProductRankingCard, type RankedProduct } from "@/features/sales/components/product-ranking-card";
import { useProductRanking } from "@/features/sales/hooks/use-product-ranking";
import { useProductRankingByWeight } from "@/features/sales/hooks/use-product-ranking-by-weight";
import { formatCurrency, formatInteger, formatKg, isoDateDaysAgo, todayIsoDate } from "@/lib/format";
import { useVendedorStoreFilter } from "@/features/sales/hooks/use-vendedor-store-filter";
import { useStores } from "@/features/sales/hooks/use-stores";
import { fetchProductRanking, fetchProductRankingByWeight } from "@/features/sales/api/sales.api";
import { fileSlug, formatRange, infoRows, round2, round3, sharePct, storeLabel } from "@/lib/export-helpers";
import type { SalesFilters, TopProduct, TopProductByWeight } from "@/features/sales/types/sales.types";

const DEFAULT_LIMIT = 10;
// Para el Excel se piden todos los productos vendidos en el rango.
const EXPORT_LIMIT = 1000;

const byUnits = (products: TopProduct[] | undefined): RankedProduct[] =>
  (products ?? []).map((p) => ({
    id: p.productId,
    name: p.productName,
    value: p.totalQuantity,
    valueText: formatInteger(p.totalQuantity),
    secondaryText: formatCurrency(p.totalRevenue),
  }));
const byWeight = (products: TopProductByWeight[] | undefined): RankedProduct[] =>
  (products ?? []).map((p) => ({
    id: p.productId,
    name: p.productName,
    value: p.totalKg,
    valueText: formatKg(p.totalKg),
    secondaryText: formatCurrency(p.totalRevenue),
  }));

// La comparación mes en curso vs. mes anterior se movió a su propia
// pantalla (Productos → Comparación, /dashboard/comparacion-productos).
// Diseño de Visitas: encabezado compacto y rankings en cards con
// Gráfica / Tabla y "Top N".
export default function ProductosPage() {
  const { defaultPosConfigId } = useVendedorStoreFilter();
  const { data: stores } = useStores();
  const [filters, setFilters] = useState<SalesFilters>({
    dateFrom: isoDateDaysAgo(29),
    dateTo: todayIsoDate(),
    posConfigId: defaultPosConfigId,
  });
  const [topLimit, setTopLimit] = useState(DEFAULT_LIMIT);
  const [bottomLimit, setBottomLimit] = useState(DEFAULT_LIMIT);
  const [weightTopLimit, setWeightTopLimit] = useState(DEFAULT_LIMIT);
  const [weightBottomLimit, setWeightBottomLimit] = useState(DEFAULT_LIMIT);

  const topProducts = useProductRanking(filters, topLimit, "desc");
  const bottomProducts = useProductRanking(filters, bottomLimit, "asc");
  const weightTopProducts = useProductRankingByWeight(filters, weightTopLimit, "desc");
  const weightBottomProducts = useProductRankingByWeight(filters, weightBottomLimit, "asc");

  const top = useMemo(() => byUnits(topProducts.data), [topProducts.data]);
  const bottom = useMemo(() => byUnits(bottomProducts.data), [bottomProducts.data]);
  const weightTop = useMemo(() => byWeight(weightTopProducts.data), [weightTopProducts.data]);
  const weightBottom = useMemo(() => byWeight(weightBottomProducts.data), [weightBottomProducts.data]);

  return (
    <div className="flex flex-col gap-6">
      <SalesFiltersBar
        page="productos"
        guide="inline"
        filters={filters}
        onChange={setFilters}
        actions={
          <ExportExcelButton
            filename={`mejores-productos-${fileSlug(storeLabel(filters.posConfigId, stores))}`}
            sheets={async () => {
              // Todos los productos del rango (no solo el Top de cada card):
              // los menos vendidos son el final de la misma lista.
              const [units, kilos] = await Promise.all([
                fetchProductRanking(filters, EXPORT_LIMIT, "desc"),
                fetchProductRankingByWeight(filters, EXPORT_LIMIT, "desc"),
              ]);
              const unitsRevenue = units.reduce((sum, p) => sum + p.totalRevenue, 0);
              const kilosRevenue = kilos.reduce((sum, p) => sum + p.totalRevenue, 0);
              return [
                {
                  name: "Resumen",
                  rows: infoRows([
                    ["Reporte", "Mejores productos (venta de caja)"],
                    ["Período", formatRange(filters.dateFrom, filters.dateTo)],
                    ["Tienda", storeLabel(filters.posConfigId, stores)],
                    ["Productos por unidad vendidos", units.length],
                    ["Unidades vendidas", units.reduce((sum, p) => sum + p.totalQuantity, 0)],
                    ["Ingresos por unidad ($)", round2(unitsRevenue)],
                    ["Productos a granel vendidos", kilos.length],
                    ["Kg vendidos", round3(kilos.reduce((sum, p) => sum + p.totalKg, 0))],
                    ["Ingresos a granel ($)", round2(kilosRevenue)],
                  ]),
                },
                {
                  name: "Por unidades",
                  rows: units.map((p, index) => ({
                    "#": index + 1,
                    Producto: p.productName,
                    Unidades: p.totalQuantity,
                    "Ingresos ($)": round2(p.totalRevenue),
                    "Precio promedio ($)": p.totalQuantity > 0 ? round2(p.totalRevenue / p.totalQuantity) : "",
                    "% de ingresos": sharePct(p.totalRevenue, unitsRevenue),
                  })),
                },
                {
                  name: "A granel",
                  rows: kilos.map((p, index) => ({
                    "#": index + 1,
                    Producto: p.productName,
                    Kg: round3(p.totalKg),
                    "Ingresos ($)": round2(p.totalRevenue),
                    "Precio por Kg ($)": p.totalKg > 0 ? round2(p.totalRevenue / p.totalKg) : "",
                    "% de ingresos": sharePct(p.totalRevenue, kilosRevenue),
                  })),
                },
              ];
            }}
          />
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ProductRankingCard
          icon={ArrowUpWideNarrow}
          title="Más vendidos"
          description="Los productos con más unidades vendidas en el rango."
          items={top}
          valueLabel="Unidades"
          secondaryLabel="Ingresos"
          limit={topLimit}
          onLimitChange={setTopLimit}
          isLoading={topProducts.isLoading}
          errorMessage={topProducts.error?.message}
          emptyLabel="Sin productos vendidos en el rango seleccionado"
        />
        <ProductRankingCard
          icon={ArrowDownWideNarrow}
          title="Menos vendidos"
          description="Los productos con menos unidades vendidas en el rango."
          items={bottom}
          valueLabel="Unidades"
          secondaryLabel="Ingresos"
          limit={bottomLimit}
          onLimitChange={setBottomLimit}
          isLoading={bottomProducts.isLoading}
          errorMessage={bottomProducts.error?.message}
          emptyLabel="Sin productos vendidos en el rango seleccionado"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ProductRankingCard
          icon={Scale}
          title="A granel más vendidos"
          description="Por Kg vendidos (ej. Crocks); no compiten con el ranking por unidades."
          items={weightTop}
          valueLabel="Kg"
          secondaryLabel="Ingresos"
          limit={weightTopLimit}
          onLimitChange={setWeightTopLimit}
          isLoading={weightTopProducts.isLoading}
          errorMessage={weightTopProducts.error?.message}
          emptyLabel="Sin productos a granel vendidos en el rango seleccionado"
        />
        <ProductRankingCard
          icon={Weight}
          title="A granel menos vendidos"
          description="Los productos a granel con menos Kg vendidos en el rango."
          items={weightBottom}
          valueLabel="Kg"
          secondaryLabel="Ingresos"
          limit={weightBottomLimit}
          onLimitChange={setWeightBottomLimit}
          isLoading={weightBottomProducts.isLoading}
          errorMessage={weightBottomProducts.error?.message}
          emptyLabel="Sin productos a granel vendidos en el rango seleccionado"
        />
      </div>
    </div>
  );
}
