"use client";

import { useMemo, useState } from "react";
import type { LucideIcon } from "lucide-react";
import { AreaChart as AreaIcon, BarChart3, CalendarDays, ChartSpline } from "lucide-react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ReferenceLine, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { ChartSkeleton } from "@/components/ui/chart-skeleton";
import { ChartErrorState } from "@/components/ui/chart-error-state";
import { SegmentedControl } from "@/design-system/components/segmented-control";
import { formatLongDate, formatShortDate, todayIsoDate } from "@/lib/format";
import type { DailySalesPoint } from "@/features/sales/types/sales.types";

type ChartType = "area" | "bar";

const CHART_TYPE_OPTIONS = [
  { value: "area" as const, label: "Área", icon: <AreaIcon className="size-3.5" aria-hidden="true" /> },
  { value: "bar" as const, label: "Barras", icon: <BarChart3 className="size-3.5" aria-hidden="true" /> },
];

export type DailyMetricKey = "orderCount" | "totalRevenue" | "totalTax";

interface DailyTrendCardProps {
  data: DailySalesPoint[];
  metricKey: DailyMetricKey;
  /** Nombre de la serie en el tooltip ("Visitas", "Ventas"). */
  seriesLabel: string;
  title: string;
  description: string;
  icon?: LucideIcon;
  formatValue: (value: number) => string;
  /** Formato corto del eje Y (por defecto, formatValue). */
  formatAxisValue?: (value: number) => string;
  /** Si viene, línea punteada con el promedio por día. */
  average?: number;
  emptyLabel: string;
  isLoading: boolean;
  errorMessage?: string | null;
}

/**
 * Tendencia diaria en una card (Visitas, Resumen de ventas…) con el
 * ChartContainer de shadcn: área o barras, línea punteada del promedio y
 * tooltip con la fecha completa. El día de hoy sin órdenes (aún no abre o no
 * ha vendido) no se dibuja para que la línea no caiga a cero; la tabla sí lo
 * muestra.
 */
export function DailyTrendCard({
  data,
  metricKey,
  seriesLabel,
  title,
  description,
  icon: Icon = ChartSpline,
  formatValue,
  formatAxisValue = formatValue,
  average = 0,
  emptyLabel,
  isLoading,
  errorMessage,
}: DailyTrendCardProps) {
  const chartConfig: ChartConfig = { [metricKey]: { label: seriesLabel, color: "var(--chart-1)" } };
  const [chartType, setChartType] = useState<ChartType>("area");
  const today = todayIsoDate();

  const points = useMemo(
    () => data.filter((point, index) => !(index === data.length - 1 && point.date === today && point.orderCount === 0)),
    [data, today],
  );
  const hasData = points.some((point) => point[metricKey] > 0);
  const range = hasData ? `Del ${formatShortDate(points[0].date)} al ${formatShortDate(points[points.length - 1].date)}` : null;

  const shared = (
    <>
      <CartesianGrid vertical={false} />
      <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={10} minTickGap={28} tickFormatter={formatShortDate} />
      <YAxis tickLine={false} axisLine={false} tickMargin={8} width={56} tickFormatter={formatAxisValue} />
      <ChartTooltip
        cursor={chartType === "bar" ? { fill: "var(--muted)", opacity: 0.7 } : true}
        content={
          <ChartTooltipContent
            indicator={chartType === "bar" ? "dot" : "line"}
            labelFormatter={(_, payload) => {
              const date = payload?.[0]?.payload?.date as string | undefined;
              return date ? formatLongDate(date) : "";
            }}
            formatter={(value) => (
              <div className="flex w-full items-center justify-between gap-4">
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <span className="size-2.5 rounded-[2px]" style={{ background: `var(--color-${metricKey})` }} aria-hidden="true" />
                  {seriesLabel}
                </span>
                <span className="font-mono font-medium tabular-nums text-foreground">{formatValue(Number(value))}</span>
              </div>
            )}
          />
        }
      />
      {average > 0 && (
        <ReferenceLine
          y={average}
          stroke="var(--muted-foreground)"
          strokeOpacity={0.55}
          strokeDasharray="4 4"
          label={{
            value: `Promedio ${formatValue(average)}`,
            position: "insideTopLeft",
            offset: 8,
            fill: "var(--muted-foreground)",
            fontSize: 11,
            fontWeight: 500,
          }}
        />
      )}
    </>
  );

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
            <Icon className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-foreground">{title}</h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {description}
              {average > 0 && "; la línea punteada es el promedio"}.
            </p>
          </div>
        </div>
        <SegmentedControl
          options={CHART_TYPE_OPTIONS}
          value={chartType}
          onChange={setChartType}
          ariaLabel="Tipo de gráfica"
          className="self-start sm:self-auto"
        />
      </div>

      {isLoading ? (
        <ChartSkeleton height={280} />
      ) : errorMessage ? (
        <ChartErrorState message={errorMessage} />
      ) : !hasData ? (
        <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">{emptyLabel}</div>
      ) : (
        <ChartContainer config={chartConfig} className="aspect-auto h-[280px] w-full">
          {chartType === "bar" ? (
            <BarChart data={points} margin={{ top: 8, left: 0, right: 4 }}>
              {shared}
              <Bar dataKey={metricKey} fill={`var(--color-${metricKey})`} radius={[4, 4, 0, 0]} maxBarSize={28} />
            </BarChart>
          ) : (
            <AreaChart data={points} margin={{ top: 8, left: 0, right: 4 }}>
              <defs>
                <linearGradient id={`trend-fill-${metricKey}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={`var(--color-${metricKey})`} stopOpacity={0.28} />
                  <stop offset="95%" stopColor={`var(--color-${metricKey})`} stopOpacity={0.02} />
                </linearGradient>
              </defs>
              {shared}
              <Area
                dataKey={metricKey}
                type="natural"
                stroke={`var(--color-${metricKey})`}
                strokeWidth={2}
                fill={`url(#trend-fill-${metricKey})`}
                dot={false}
                activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--card)" }}
              />
            </AreaChart>
          )}
        </ChartContainer>
      )}

      {range && !isLoading && !errorMessage && (
        <p className="flex items-center gap-1.5 border-t border-border pt-3 text-xs text-muted-foreground">
          <CalendarDays className="size-3.5" aria-hidden="true" />
          {range}
          {points.length !== data.length && " · hoy no se dibuja hasta que tenga órdenes"}
        </p>
      )}
    </section>
  );
}
