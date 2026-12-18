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
import type { SalesFilters, TopProduct, TopProductByWeight } from "@/features/sales/types/sales.types";

const DEFAULT_LIMIT = 10;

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
            filename="mejores-productos"
            sheets={() => [
              {
                name: "Más vendidos",
                rows: (topProducts.data ?? []).map((p) => ({ Producto: p.productName, Unidades: p.totalQuantity, Ingresos: p.totalRevenue })),
              },
              {
                name: "Menos vendidos",
                rows: (bottomProducts.data ?? []).map((p) => ({ Producto: p.productName, Unidades: p.totalQuantity, Ingresos: p.totalRevenue })),
              },
              {
                name: "Granel más vendido",
                rows: (weightTopProducts.data ?? []).map((p) => ({ Producto: p.productName, Kg: p.totalKg, Ingresos: p.totalRevenue })),
              },
              {
                name: "Granel menos vendido",
                rows: (weightBottomProducts.data ?? []).map((p) => ({ Producto: p.productName, Kg: p.totalKg, Ingresos: p.totalRevenue })),
              },
            ]}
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
