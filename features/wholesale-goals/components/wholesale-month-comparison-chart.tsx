"use client";

import { ChartColumnBig } from "lucide-react";
import { Bar, BarChart, CartesianGrid, LabelList, XAxis, YAxis } from "recharts";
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
import { PERIOD_A_COLOR, PERIOD_B_COLOR } from "@/lib/chart-colors";
import { formatCurrency, formatCurrencyCompact } from "@/lib/format";
import type { WholesaleGoalSummaryItem } from "../types/wholesale-goals.types";

interface ComparisonRow {
  clientKey: string;
  clientLabel: string;
  current: number;
  previous: number;
}

function mergeByClient(currentItems: WholesaleGoalSummaryItem[], previousItems: WholesaleGoalSummaryItem[]): ComparisonRow[] {
  const previousByKey = new Map(previousItems.map((item) => [item.clientKey, item.actualRevenue]));
  return currentItems.map((item) => ({
    clientKey: item.clientKey,
    clientLabel: item.clientLabel,
    current: item.actualRevenue,
    previous: previousByKey.get(item.clientKey) ?? 0,
  }));
}

const label = (value: unknown) => (typeof value === "number" ? formatCurrencyCompact(value) : "");

interface WholesaleMonthComparisonChartProps {
  currentItems: WholesaleGoalSummaryItem[];
  previousItems: WholesaleGoalSummaryItem[];
  currentLabel: string;
  previousLabel: string;
  isLoading: boolean;
  errorMessage?: string | null;
  emptyLabel: string;
}

/**
 * Mes elegido contra el anterior por cliente de mayoreo, con el
 * ChartContainer de shadcn: el mes elegido en café y el anterior en gris
 * (referencia). Usa /wholesale-goals/summary de ambos meses, la misma
 * definición de "venta a la fecha" que la tabla.
 */
export function WholesaleMonthComparisonChart({
  currentItems,
  previousItems,
  currentLabel,
  previousLabel,
  isLoading,
  errorMessage,
  emptyLabel,
}: WholesaleMonthComparisonChartProps) {
  const rows = mergeByClient(currentItems, previousItems);
  const chartConfig = {
    current: { label: currentLabel, color: PERIOD_A_COLOR },
    previous: { label: previousLabel, color: PERIOD_B_COLOR },
  } satisfies ChartConfig;

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-5">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
          <ChartColumnBig className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-foreground">Comparativo por cliente</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Venta de {currentLabel} contra {previousLabel} de cada cliente de mayoreo.
          </p>
        </div>
      </div>

      {isLoading ? (
        <ChartSkeleton height={300} />
      ) : errorMessage ? (
        <ChartErrorState message={errorMessage} />
      ) : rows.length === 0 ? (
        <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">{emptyLabel}</div>
      ) : (
        <ChartContainer config={chartConfig} className="aspect-auto h-[300px] w-full">
          <BarChart data={rows} margin={{ top: 24, left: 4, right: 4 }} barGap={6}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="clientLabel" tickLine={false} axisLine={false} tickMargin={10} interval={0} />
            <YAxis hide />
            <ChartTooltip
              cursor={{ fill: "var(--muted)", opacity: 0.7 }}
              content={
                <ChartTooltipContent
                  indicator="dot"
                  formatter={(value, name) => (
                    <div className="flex w-full items-center justify-between gap-4">
                      <span className="flex items-center gap-1.5 text-muted-foreground">
                        <span className="size-2.5 rounded-[2px]" style={{ background: `var(--color-${String(name)})` }} aria-hidden="true" />
                        {name === "current" ? currentLabel : previousLabel}
                      </span>
                      <span className="font-mono font-medium tabular-nums text-foreground">{formatCurrency(Number(value))}</span>
                    </div>
                  )}
                />
              }
            />
            <ChartLegend content={<ChartLegendContent />} verticalAlign="top" />
            <Bar dataKey="current" fill="var(--color-current)" radius={[4, 4, 0, 0]} maxBarSize={48}>
              <LabelList dataKey="current" position="top" offset={6} className="fill-foreground" fontSize={11} formatter={label} />
            </Bar>
            <Bar dataKey="previous" fill="var(--color-previous)" radius={[4, 4, 0, 0]} maxBarSize={48}>
              <LabelList dataKey="previous" position="top" offset={6} className="fill-muted-foreground" fontSize={11} formatter={label} />
            </Bar>
          </BarChart>
        </ChartContainer>
      )}
    </section>
  );
}
