"use client";

import { useMemo } from "react";
import { Store } from "lucide-react";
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
import { STORE_COLORS } from "@/lib/chart-colors";
import { formatCurrency, formatLongDate, formatShortDate } from "@/lib/format";
import { averageTicketOf, type StoreDailyTicketSeries } from "../types/ticket-diario.types";

interface MergedRow {
  date: string;
  [seriesKey: string]: string | number | null;
}

function seriesKeyFor(posConfigId: number): string {
  return `store_${posConfigId}`;
}

function mergeByDate(series: StoreDailyTicketSeries[]): MergedRow[] {
  const dates = series[0]?.points.map((point) => point.date) ?? [];
  return dates.map((date, index) => {
    const row: MergedRow = { date };
    for (const { store, points } of series) {
      row[seriesKeyFor(store.id)] = points[index] ? averageTicketOf(points[index]) : null;
    }
    return row;
  });
}

interface StoreDailyTicketChartProps {
  series: StoreDailyTicketSeries[];
  isLoading: boolean;
  monthLabel: string;
}

/** Ticket promedio diario del mes elegido, una línea por tienda (siempre todas), con el ChartContainer de shadcn. */
export function StoreDailyTicketChart({ series, isLoading, monthLabel }: StoreDailyTicketChartProps) {
  const hasData = series.some((s) => s.points.some((p) => p.orderCount > 0));
  const rows = useMemo(() => mergeByDate(series), [series]);
  const chartConfig = useMemo<ChartConfig>(
    () => Object.fromEntries(series.map(({ store }, index) => [seriesKeyFor(store.id), { label: store.name, color: STORE_COLORS[index % STORE_COLORS.length] }])),
    [series],
  );

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-5">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
          <Store className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-foreground">Ticket promedio por tienda</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Ticket de cada día de cada tienda en <span className="capitalize">{monthLabel}</span>.
          </p>
        </div>
      </div>

      {isLoading ? (
        <ChartSkeleton height={300} />
      ) : !hasData ? (
        <div className="flex h-72 items-center justify-center text-sm text-muted-foreground">Sin órdenes en el mes seleccionado.</div>
      ) : (
        <ChartContainer config={chartConfig} className="aspect-auto h-[300px] w-full">
          <LineChart data={rows} margin={{ top: 8, left: 0, right: 8 }}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={10} minTickGap={20} tickFormatter={(value: string) => formatShortDate(value)} />
            <YAxis tickLine={false} axisLine={false} tickMargin={8} width={56} tickFormatter={formatCurrency} domain={["auto", "auto"]} />
            <ChartTooltip
              cursor
              content={
                <ChartTooltipContent
                  indicator="line"
                  labelFormatter={(_, payload) => {
                    const date = payload?.[0]?.payload?.date as string | undefined;
                    return date ? formatLongDate(date) : "";
                  }}
                  formatter={(value, name) => (
                    <div className="flex w-full items-center justify-between gap-4">
                      <span className="flex items-center gap-1.5 text-muted-foreground">
                        <span className="size-2.5 rounded-[2px]" style={{ background: `var(--color-${String(name)})` }} aria-hidden="true" />
                        {chartConfig[String(name)]?.label}
                      </span>
                      <span className="font-mono font-medium tabular-nums text-foreground">{value == null ? "—" : formatCurrency(Number(value))}</span>
                    </div>
                  )}
                />
              }
            />
            <ChartLegend content={<ChartLegendContent />} verticalAlign="top" />
            {series.map(({ store }) => (
              <Line
                key={store.id}
                dataKey={seriesKeyFor(store.id)}
                type="monotone"
                stroke={`var(--color-${seriesKeyFor(store.id)})`}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--card)" }}
                connectNulls={false}
              />
            ))}
          </LineChart>
        </ChartContainer>
      )}
    </section>
  );
}
