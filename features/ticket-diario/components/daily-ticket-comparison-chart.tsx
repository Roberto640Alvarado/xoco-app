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
import { PERIOD_A_COLOR, PERIOD_B_COLOR } from "@/lib/chart-colors";
import { formatCurrency } from "@/lib/format";
import { averageTicketOf } from "../types/ticket-diario.types";
import type { DailySalesPoint } from "@/features/sales/types/sales.types";

interface ComparisonRow {
  day: number;
  older: number | null;
  recent: number | null;
}

// Día 1..31 del mes (no la fecha real): así se alinean meses de distinto largo.
function mergeByDayIndex(olderPoints: DailySalesPoint[], recentPoints: DailySalesPoint[]): ComparisonRow[] {
  const totalDays = Math.max(olderPoints.length, recentPoints.length);
  return Array.from({ length: totalDays }, (_, index) => ({
    day: index + 1,
    older: olderPoints[index] ? averageTicketOf(olderPoints[index]) : null,
    recent: recentPoints[index] ? averageTicketOf(recentPoints[index]) : null,
  }));
}

interface DailyTicketComparisonChartProps {
  title: string;
  olderLabel: string;
  recentLabel: string;
  olderPoints: DailySalesPoint[] | undefined;
  recentPoints: DailySalesPoint[] | undefined;
  isLoading: boolean;
}

/**
 * "Comportamiento del ticket promedio [mes ante-anterior] vrs [mes
 * anterior]" con el ChartContainer de shadcn: el mes más reciente en café y
 * el de referencia en gris punteado. Un día sin órdenes queda vacío (no $0).
 */
export function DailyTicketComparisonChart({ title, olderLabel, recentLabel, olderPoints, recentPoints, isLoading }: DailyTicketComparisonChartProps) {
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
          <ChartSpline className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-foreground first-letter:uppercase">{title}</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">Ticket promedio de cada día del mes, alineado por número de día.</p>
        </div>
      </div>

      {isLoading ? (
        <ChartSkeleton height={300} />
      ) : !hasData ? (
        <div className="flex h-72 items-center justify-center text-sm text-muted-foreground">Sin órdenes en los meses comparados.</div>
      ) : (
        <ChartContainer config={chartConfig} className="aspect-auto h-[300px] w-full">
          <LineChart data={rows} margin={{ top: 8, left: 0, right: 8 }}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={10} minTickGap={16} tickFormatter={(day: number) => `Día ${day}`} />
            <YAxis tickLine={false} axisLine={false} tickMargin={8} width={56} tickFormatter={formatCurrency} domain={["auto", "auto"]} />
            <ChartTooltip
              cursor
              content={
                <ChartTooltipContent
                  indicator="line"
                  labelFormatter={(_, payload) => `Día ${payload?.[0]?.payload?.day ?? ""}`}
                  formatter={(value, name) => (
                    <div className="flex w-full items-center justify-between gap-4">
                      <span className="flex items-center gap-1.5 text-muted-foreground">
                        <span className="size-2.5 rounded-[2px]" style={{ background: `var(--color-${String(name)})` }} aria-hidden="true" />
                        {name === "recent" ? recentLabel : olderLabel}
                      </span>
                      <span className="font-mono font-medium tabular-nums text-foreground">{value == null ? "—" : formatCurrency(Number(value))}</span>
                    </div>
                  )}
                />
              }
            />
            <ChartLegend content={<ChartLegendContent />} verticalAlign="top" />
            <Line dataKey="older" type="monotone" stroke="var(--color-older)" strokeWidth={2} strokeDasharray="5 4" dot={false} activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--card)" }} connectNulls={false} />
            <Line dataKey="recent" type="monotone" stroke="var(--color-recent)" strokeWidth={2} dot={false} activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--card)" }} connectNulls={false} />
          </LineChart>
        </ChartContainer>
      )}
    </section>
  );
}
