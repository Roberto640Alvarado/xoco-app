"use client";

import { useState } from "react";
import type { LucideIcon } from "lucide-react";
import { BarChart3, Table2 } from "lucide-react";
import { Bar, BarChart, CartesianGrid, LabelList, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { ChartSkeleton } from "@/components/ui/chart-skeleton";
import { ChartErrorState } from "@/components/ui/chart-error-state";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { SegmentedControl } from "@/design-system/components/segmented-control";

export interface RankedProduct {
  id: number;
  name: string;
  /** El valor que mide la barra (unidades, Kg o dinero). */
  value: number;
  /** `value` ya formateado ("1,005", "1.8 kg", "$320.00"). */
  valueText: string;
  /** El otro dato del producto, ya formateado (ej. los ingresos). */
  secondaryText: string;
}

type RankingView = "chart" | "table";

const VIEW_OPTIONS = [
  { value: "chart" as const, label: "Gráfica", icon: <BarChart3 className="size-3.5" aria-hidden="true" /> },
  { value: "table" as const, label: "Tabla", icon: <Table2 className="size-3.5" aria-hidden="true" /> },
];

export const RANKING_LIMIT_OPTIONS = [5, 10, 20, 30, 50] as const;

const chartConfig = {
  value: { label: "Vendido", color: "var(--chart-1)" },
} satisfies ChartConfig;

const ROW_HEIGHT = 32;

interface ProductRankingCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  items: RankedProduct[];
  /** Nombre de lo que mide la barra: "Unidades", "Kg", "Ingresos". */
  valueLabel: string;
  /** Nombre del otro dato: "Ingresos", "Cantidad". */
  secondaryLabel: string;
  /** Sin `onLimitChange` no se muestra el selector de Top (lo maneja la página). */
  limit?: number;
  onLimitChange?: (limit: number) => void;
  isLoading: boolean;
  errorMessage?: string | null;
  emptyLabel: string;
  /** Ancla del tour guiado (data-tour). */
  tourId?: string;
}

/**
 * Ranking de productos en una card: ícono, título y descripción, el tamaño
 * del top (5 a 50, opcional) y el cambio Gráfica / Tabla. La gráfica es de barras
 * horizontales con el ChartContainer de shadcn (un solo color: es magnitud,
 * no identidad). Dibuja en el orden que recibe: desc para "más vendidos",
 * asc para "menos vendidos".
 */
export function ProductRankingCard({
  icon: Icon,
  title,
  description,
  items,
  valueLabel,
  secondaryLabel,
  limit,
  onLimitChange,
  isLoading,
  errorMessage,
  emptyLabel,
  tourId,
}: ProductRankingCardProps) {
  const [view, setView] = useState<RankingView>("chart");

  return (
    <section className="flex min-w-0 flex-col gap-4 rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-5" data-tour={tourId}>
      <div className="flex flex-col gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
            <Icon className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-foreground">{title}</h2>
            <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <SegmentedControl options={VIEW_OPTIONS} value={view} onChange={setView} ariaLabel={`Ver ${title} como`} />
          {onLimitChange && limit !== undefined && (
          <Select value={String(limit)} onValueChange={(next) => onLimitChange(Number(next))}>
            <SelectTrigger size="sm" className="w-[110px]" aria-label="Cuántos productos mostrar">
              <SelectValue>{(raw: string) => `Top ${raw}`}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {RANKING_LIMIT_OPTIONS.map((option) => (
                <SelectItem key={option} value={String(option)}>
                  Top {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          )}
        </div>
      </div>

      {isLoading ? (
        <ChartSkeleton height={280} />
      ) : errorMessage ? (
        <ChartErrorState message={errorMessage} />
      ) : items.length === 0 ? (
        <div className="flex h-48 items-center justify-center text-center text-sm text-muted-foreground">{emptyLabel}</div>
      ) : view === "chart" ? (
        <ChartContainer config={chartConfig} className="aspect-auto w-full" style={{ height: Math.max(items.length * ROW_HEIGHT, 160) }}>
          <BarChart data={items} layout="vertical" margin={{ top: 0, right: 56, left: 0, bottom: 0 }} barCategoryGap={6}>
            <CartesianGrid horizontal={false} />
            <XAxis type="number" dataKey="value" hide />
            <YAxis
              type="category"
              dataKey="name"
              tickLine={false}
              axisLine={false}
              width={150}
              tickFormatter={(name: string) => (name.length > 22 ? `${name.slice(0, 21)}…` : name)}
            />
            <ChartTooltip
              cursor={{ fill: "var(--muted)", opacity: 0.7 }}
              content={
                <ChartTooltipContent
                  hideIndicator
                  labelFormatter={(_, payload) => String(payload?.[0]?.payload?.name ?? "")}
                  formatter={(_value, _name, entry) => {
                    const item = entry.payload as RankedProduct;
                    return (
                      <div className="flex w-full flex-col gap-0.5">
                        <span className="flex justify-between gap-4">
                          <span className="text-muted-foreground">{valueLabel}</span>
                          <span className="font-mono font-medium tabular-nums text-foreground">{item.valueText}</span>
                        </span>
                        <span className="flex justify-between gap-4">
                          <span className="text-muted-foreground">{secondaryLabel}</span>
                          <span className="font-mono font-medium tabular-nums text-foreground">{item.secondaryText}</span>
                        </span>
                      </div>
                    );
                  }}
                />
              }
            />
            <Bar dataKey="value" fill="var(--color-value)" radius={[0, 4, 4, 0]} maxBarSize={22}>
              <LabelList dataKey="valueText" position="right" offset={8} className="fill-muted-foreground" fontSize={12} />
            </Bar>
          </BarChart>
        </ChartContainer>
      ) : (
        <div className="-mx-4 max-h-[420px] overflow-y-auto border-t border-border sm:-mx-5">
          <Table>
            <TableHeader className="sticky top-0 z-10 bg-card">
              <TableRow>
                <TableHead className="w-12 pl-4 sm:pl-5">#</TableHead>
                <TableHead>Producto</TableHead>
                <TableHead className="text-right">{valueLabel}</TableHead>
                <TableHead className="pr-4 text-right sm:pr-5">{secondaryLabel}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item, index) => (
                <TableRow key={item.id}>
                  <TableCell className="pl-4 text-muted-foreground tabular-nums sm:pl-5">{index + 1}</TableCell>
                  <TableCell className="whitespace-normal font-medium text-foreground">{item.name}</TableCell>
                  <TableCell className="text-right font-semibold tabular-nums">{item.valueText}</TableCell>
                  <TableCell className="pr-4 text-right tabular-nums text-muted-foreground sm:pr-5">{item.secondaryText}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </section>
  );
}
