"use client";

import { ChartColumnBig } from "lucide-react";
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
import { PERIOD_A_COLOR, PERIOD_B_COLOR } from "@/lib/chart-colors";
import { formatCurrency, formatCurrencyCompact } from "@/lib/format";
import type { DailySalesPoint } from "@/features/sales/types/sales.types";

interface ComparisonRow {
  day: number;
  older?: number;
  recent?: number;
}

// Día 1..31 del mes (no la fecha real): así se alinean meses de distinto largo.
function mergeByDayIndex(olderPoints: DailySalesPoint[], recentPoints: DailySalesPoint[]): ComparisonRow[] {
  const totalDays = Math.max(olderPoints.length, recentPoints.length);
  return Array.from({ length: totalDays }, (_, index) => ({
    day: index + 1,
    older: olderPoints[index]?.totalRevenue,
    recent: recentPoints[index]?.totalRevenue,
  }));
}

interface DailySalesComparisonChartProps {
  title: string;
  olderLabel: string;
  recentLabel: string;
  olderPoints: DailySalesPoint[] | undefined;
  recentPoints: DailySalesPoint[] | undefined;
  isLoading: boolean;
}

/**
 * "Comportamiento de venta [mes ante-anterior] vrs [mes anterior]" con el
 * ChartContainer de shadcn: barras agrupadas por día del mes, el mes más
 * reciente en el color de la marca y el de referencia en gris.
 */
export function DailySalesComparisonChart({ title, olderLabel, recentLabel, olderPoints, recentPoints, isLoading }: DailySalesComparisonChartProps) {
  const rows = mergeByDayIndex(olderPoints ?? [], recentPoints ?? []);
  const hasData = rows.some((row) => (row.older ?? 0) > 0 || (row.recent ?? 0) > 0);

  const chartConfig = {
    recent: { label: recentLabel, color: PERIOD_A_COLOR },
    older: { label: olderLabel, color: PERIOD_B_COLOR },
  } satisfies ChartConfig;

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-5">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
          <ChartColumnBig className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-foreground first-letter:uppercase">{title}</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">Venta de cada día del mes, alineada por número de día.</p>
        </div>
      </div>

      {isLoading ? (
        <ChartSkeleton height={300} />
      ) : !hasData ? (
        <div className="flex h-72 items-center justify-center text-sm text-muted-foreground">Sin venta en los meses comparados.</div>
      ) : (
        <ChartContainer config={chartConfig} className="aspect-auto h-[300px] w-full">
          <BarChart data={rows} margin={{ top: 8, left: 0, right: 8 }} barGap={2} barCategoryGap="18%">
            <CartesianGrid vertical={false} />
            <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={10} minTickGap={16} tickFormatter={(day: number) => `Día ${day}`} />
            <YAxis tickLine={false} axisLine={false} tickMargin={8} width={56} tickFormatter={formatCurrencyCompact} />
            <ChartTooltip
              cursor={{ fill: "var(--muted)", opacity: 0.7 }}
              content={
                <ChartTooltipContent
                  indicator="dot"
                  labelFormatter={(_, payload) => `Día ${payload?.[0]?.payload?.day ?? ""}`}
                  formatter={(value, name) => (
                    <div className="flex w-full items-center justify-between gap-4">
                      <span className="flex items-center gap-1.5 text-muted-foreground">
                        <span className="size-2.5 rounded-[2px]" style={{ background: `var(--color-${String(name)})` }} aria-hidden="true" />
                        {name === "recent" ? recentLabel : olderLabel}
                      </span>
                      <span className="font-mono font-medium tabular-nums text-foreground">{formatCurrency(Number(value))}</span>
                    </div>
                  )}
                />
              }
            />
            <ChartLegend content={<ChartLegendContent />} verticalAlign="top" />
            <Bar dataKey="older" fill="var(--color-older)" radius={[3, 3, 0, 0]} maxBarSize={12} />
            <Bar dataKey="recent" fill="var(--color-recent)" radius={[3, 3, 0, 0]} maxBarSize={12} />
          </BarChart>
        </ChartContainer>
      )}
    </section>
  );
}
