"use client";

import type { ReactNode } from "react";
import { ChartBarBig } from "lucide-react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { ChartSkeleton } from "@/components/ui/chart-skeleton";
import { ChartErrorState } from "@/components/ui/chart-error-state";
import { ChangeIndicator } from "@/design-system/components/change-indicator";
import { PERIOD_A_COLOR, PERIOD_B_COLOR } from "@/lib/chart-colors";
import { formatCurrency, formatInteger } from "@/lib/format";
import type { ProductComparisonItem, ProductComparisonMetric } from "../types/sales.types";

interface ChartRow {
  productId: number;
  productName: string;
  a: number;
  b: number;
  quantityA: number;
  quantityB: number;
  revenueA: number;
  revenueB: number;
}

function toChartRow(item: ProductComparisonItem, metric: ProductComparisonMetric): ChartRow {
  return {
    productId: item.productId,
    productName: item.productName,
    a: item.periodA[metric],
    b: item.periodB[metric],
    quantityA: item.periodA.quantity,
    quantityB: item.periodB.quantity,
    revenueA: item.periodA.revenue,
    revenueB: item.periodB.revenue,
  };
}

const ROW_HEIGHT = 46;

interface ProductComparisonChartCardProps {
  items: ProductComparisonItem[];
  metric: ProductComparisonMetric;
  labelA: string;
  labelB: string;
  isLoading: boolean;
  errorMessage?: string | null;
  emptyLabel: string;
  /** Controles de la gráfica (medir por, orden y top), debajo del título. */
  controls: ReactNode;
}

/**
 * "Comparación por producto" en una card: ícono, título y descripción, los
 * controles y, por producto, dos barras horizontales (período A en el color
 * de la marca y período B en gris) con el ChartContainer de shadcn. Recibe
 * los productos ya ordenados y recortados.
 */
export function ProductComparisonChartCard({
  items,
  metric,
  labelA,
  labelB,
  isLoading,
  errorMessage,
  emptyLabel,
  controls,
}: ProductComparisonChartCardProps) {
  const rows = items.map((item) => toChartRow(item, metric));
  const format = metric === "quantity" ? formatInteger : formatCurrency;
  const chartConfig = {
    a: { label: labelA, color: PERIOD_A_COLOR },
    b: { label: labelB, color: PERIOD_B_COLOR },
  } satisfies ChartConfig;

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
            <ChartBarBig className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-foreground">Comparación por producto</h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {labelA} contra {labelB}, en {metric === "quantity" ? "unidades" : "ingresos"}.
            </p>
          </div>
        </div>
        {controls}
      </div>

      {isLoading ? (
        <ChartSkeleton height={320} />
      ) : errorMessage ? (
        <ChartErrorState message={errorMessage} />
      ) : rows.length === 0 ? (
        <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">{emptyLabel}</div>
      ) : (
        <ChartContainer config={chartConfig} className="aspect-auto w-full" style={{ height: Math.max(rows.length * ROW_HEIGHT, 220) + 40 }}>
          <BarChart data={rows} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }} barCategoryGap={10} barGap={2}>
            <CartesianGrid horizontal={false} />
            <XAxis type="number" hide />
            <YAxis
              type="category"
              dataKey="productName"
              tickLine={false}
              axisLine={false}
              width={150}
              tickFormatter={(name: string) => (name.length > 22 ? `${name.slice(0, 21)}…` : name)}
            />
            <ChartTooltip
              cursor={{ fill: "var(--muted)", opacity: 0.7 }}
              content={
                <ChartTooltipContent
                  indicator="dot"
                  labelFormatter={(_, payload) => {
                    const row = payload?.[0]?.payload as ChartRow | undefined;
                    if (!row) return "";
                    return (
                      <span className="flex items-center justify-between gap-3">
                        <span>{row.productName}</span>
                        <ChangeIndicator diff={row.a - row.b} pct={row.b === 0 ? null : (row.a - row.b) / row.b} />
                      </span>
                    );
                  }}
                  formatter={(value, name) => (
                    <div className="flex w-full items-center justify-between gap-4">
                      <span className="flex items-center gap-1.5 text-muted-foreground">
                        <span className="size-2.5 rounded-[2px]" style={{ background: `var(--color-${String(name)})` }} aria-hidden="true" />
                        {name === "a" ? labelA : labelB}
                      </span>
                      <span className="font-mono font-medium tabular-nums text-foreground">{format(Number(value))}</span>
                    </div>
                  )}
                />
              }
            />
            <ChartLegend content={<ChartLegendContent />} verticalAlign="top" />
            <Bar dataKey="a" fill="var(--color-a)" radius={[0, 4, 4, 0]} maxBarSize={16} />
            <Bar dataKey="b" fill="var(--color-b)" radius={[0, 4, 4, 0]} maxBarSize={16} />
          </BarChart>
        </ChartContainer>
      )}
    </section>
  );
}
