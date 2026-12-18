"use client";

import type { LucideIcon } from "lucide-react";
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
import { PERIOD_B_COLOR } from "@/lib/chart-colors";
import { formatPercent } from "@/lib/format";

export interface GoalReachRow {
  key: string | number;
  storeName: string;
  actual: number;
  target: number | null;
  reachPercent: number | null;
}

interface GoalReachChartProps {
  rows: GoalReachRow[];
  isLoading: boolean;
  emptyLabel: string;
  title: string;
  description: string;
  actualLabel: string;
  targetLabel: string;
  formatValue: (value: number) => string;
  icon?: LucideIcon;
}

/**
 * Real contra meta por tienda (Tráfico de tiendas, Venta mensual) con el
 * ChartContainer de shadcn: el dato en el color de la marca y la meta en gris
 * (referencia), con el valor encima de cada barra y el alcance en el tooltip.
 */
export function GoalReachChart({
  rows,
  isLoading,
  emptyLabel,
  title,
  description,
  actualLabel,
  targetLabel,
  formatValue,
  icon: Icon = ChartColumnBig,
}: GoalReachChartProps) {
  const chartConfig = {
    actual: { label: actualLabel, color: "var(--chart-1)" },
    target: { label: targetLabel, color: PERIOD_B_COLOR },
  } satisfies ChartConfig;
  const label = (value: unknown) => (typeof value === "number" ? formatValue(value) : "");

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-5">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-foreground">{title}</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>
        </div>
      </div>

      {isLoading ? (
        <ChartSkeleton height={300} />
      ) : rows.length === 0 ? (
        <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">{emptyLabel}</div>
      ) : (
        <ChartContainer config={chartConfig} className="aspect-auto h-[300px] w-full">
          <BarChart data={rows} margin={{ top: 24, left: 4, right: 4 }} barGap={6}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="storeName" tickLine={false} axisLine={false} tickMargin={10} interval={0} />
            <YAxis hide />
            <ChartTooltip
              cursor={{ fill: "var(--muted)", opacity: 0.7 }}
              content={
                <ChartTooltipContent
                  indicator="dot"
                  formatter={(value, name, entry) => {
                    const row = entry.payload as GoalReachRow;
                    return (
                      <div className="flex w-full items-center justify-between gap-4">
                        <span className="flex items-center gap-1.5 text-muted-foreground">
                          <span className="size-2.5 rounded-[2px]" style={{ background: `var(--color-${String(name)})` }} aria-hidden="true" />
                          {name === "actual" ? actualLabel : targetLabel}
                        </span>
                        <span className="font-mono font-medium tabular-nums text-foreground">
                          {value == null ? "sin definir" : formatValue(Number(value))}
                          {name === "actual" && row.reachPercent != null && (
                            <span className="ml-1.5 text-muted-foreground">({formatPercent(row.reachPercent)})</span>
                          )}
                        </span>
                      </div>
                    );
                  }}
                />
              }
            />
            <ChartLegend content={<ChartLegendContent />} verticalAlign="top" />
            <Bar dataKey="actual" fill="var(--color-actual)" radius={[4, 4, 0, 0]} maxBarSize={48}>
              <LabelList dataKey="actual" position="top" offset={6} className="fill-foreground" fontSize={11} formatter={label} />
            </Bar>
            <Bar dataKey="target" fill="var(--color-target)" radius={[4, 4, 0, 0]} maxBarSize={48}>
              <LabelList dataKey="target" position="top" offset={6} className="fill-muted-foreground" fontSize={11} formatter={label} />
            </Bar>
          </BarChart>
        </ChartContainer>
      )}
    </section>
  );
}
