"use client";

import { ChartSpline } from "lucide-react";
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { ChartSkeleton } from "@/components/ui/chart-skeleton";
import { formatInteger } from "@/lib/format";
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
    older: olderPoints[index]?.orderCount,
    recent: recentPoints[index]?.orderCount,
  }));
}

interface DailyTrafficComparisonChartProps {
  title: string;
  olderLabel: string;
  recentLabel: string;
  olderPoints: DailySalesPoint[] | undefined;
  recentPoints: DailySalesPoint[] | undefined;
  isLoading: boolean;
}

/**
 * "Comportamiento del tráfico [mes anterior] vrs [mes elegido]", con el
 * ChartContainer de shadcn. El mes elegido va en el color de la marca y el
 * anterior en gris punteado (es la referencia).
 */
export function DailyTrafficComparisonChart({ title, olderLabel, recentLabel, olderPoints, recentPoints, isLoading }: DailyTrafficComparisonChartProps) {
  const rows = mergeByDayIndex(olderPoints ?? [], recentPoints ?? []);
  const hasData = rows.some((row) => (row.older ?? 0) > 0 || (row.recent ?? 0) > 0);

  const chartConfig = {
    recent: { label: recentLabel, color: "var(--chart-1)" },
    older: { label: olderLabel, color: "color-mix(in oklab, var(--muted-foreground) 70%, transparent)" },
  } satisfies ChartConfig;

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-5">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
          <ChartSpline className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="text-base font-semibold first-letter:uppercase text-foreground">{title}</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">Órdenes de cada día del mes, alineadas por número de día.</p>
        </div>
      </div>

      {isLoading ? (
        <ChartSkeleton height={300} />
      ) : !hasData ? (
        <div className="flex h-72 items-center justify-center text-sm text-muted-foreground">Sin tráfico en los meses comparados.</div>
      ) : (
        <ChartContainer config={chartConfig} className="aspect-auto h-[300px] w-full">
          <LineChart data={rows} margin={{ top: 8, left: 0, right: 8 }}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={10} minTickGap={16} tickFormatter={(day: number) => `Día ${day}`} />
            <YAxis tickLine={false} axisLine={false} tickMargin={8} width={36} tickFormatter={formatInteger} />
            <ChartTooltip
              cursor
              content={
                <ChartTooltipContent
                  indicator="line"
                  labelFormatter={(_, payload) => `Día ${payload?.[0]?.payload?.day ?? ""}`}
                  formatter={(value, name) => (
                    <div className="flex w-full items-center justify-between gap-4">
                      <span className="flex items-center gap-1.5 capitalize text-muted-foreground">
                        <span className="size-2.5 rounded-[2px]" style={{ background: `var(--color-${String(name)})` }} aria-hidden="true" />
                        {name === "recent" ? recentLabel : olderLabel}
                      </span>
                      <span className="font-mono font-medium tabular-nums text-foreground">{formatInteger(Number(value))}</span>
                    </div>
                  )}
                />
              }
            />
            <ChartLegend content={<ChartLegendContent className="capitalize" />} verticalAlign="top" />
            <Line dataKey="older" type="monotone" stroke="var(--color-older)" strokeWidth={2} strokeDasharray="5 4" dot={false} activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--card)" }} />
            <Line dataKey="recent" type="monotone" stroke="var(--color-recent)" strokeWidth={2} dot={false} activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--card)" }} />
          </LineChart>
        </ChartContainer>
      )}
    </section>
  );
}
