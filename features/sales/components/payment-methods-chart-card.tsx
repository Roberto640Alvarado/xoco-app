"use client";

import { ChartBarBig } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, LabelList, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { ChartSkeleton } from "@/components/ui/chart-skeleton";
import { ChartErrorState } from "@/components/ui/chart-error-state";
import { formatCurrency, formatInteger } from "@/lib/format";
import type { PaymentMethodTotals } from "../types/sales.types";
import { paymentMethodTypeMeta } from "../utils/payment-method-type";

const chartConfig = { amountTotal: { label: "Total" } } satisfies ChartConfig;
const ROW_HEIGHT = 34;

interface PaymentMethodsChartCardProps {
  methods: PaymentMethodTotals[];
  isLoading: boolean;
  errorMessage?: string | null;
}

/**
 * Venta por método de pago en una card, con el ChartContainer de shadcn: una
 * barra por método, coloreada por su tipo de Odoo (efectivo, tarjeta /
 * transferencia, cuenta de cliente…) con la leyenda de tipos arriba.
 */
export function PaymentMethodsChartCard({ methods, isLoading, errorMessage }: PaymentMethodsChartCardProps) {
  const typesPresent = [...new Set(methods.map((method) => method.type))];

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
            <ChartBarBig className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-foreground">Venta por método de pago</h2>
            <p className="mt-0.5 text-sm text-muted-foreground">Cada método con su total; el color es su tipo.</p>
          </div>
        </div>
        {typesPresent.length > 0 && (
          <ul className="flex flex-wrap items-center gap-x-4 gap-y-1.5" aria-label="Tipos de pago">
            {typesPresent.map((type) => {
              const meta = paymentMethodTypeMeta(type);
              return (
                <li key={type} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span className="size-2.5 rounded-[2px]" style={{ background: meta.color }} aria-hidden="true" />
                  {meta.label}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {isLoading ? (
        <ChartSkeleton height={280} />
      ) : errorMessage ? (
        <ChartErrorState message={errorMessage} />
      ) : methods.length === 0 ? (
        <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">Sin ventas en el rango seleccionado</div>
      ) : (
        <ChartContainer config={chartConfig} className="aspect-auto w-full" style={{ height: Math.max(methods.length * ROW_HEIGHT, 160) }}>
          <BarChart data={methods} layout="vertical" margin={{ top: 0, right: 88, left: 0, bottom: 0 }} barCategoryGap={6}>
            <CartesianGrid horizontal={false} />
            <XAxis type="number" dataKey="amountTotal" hide />
            <YAxis
              type="category"
              dataKey="paymentMethodName"
              tickLine={false}
              axisLine={false}
              width={160}
              tickFormatter={(name: string) => (name.length > 24 ? `${name.slice(0, 23)}…` : name)}
            />
            <ChartTooltip
              cursor={{ fill: "var(--muted)", opacity: 0.7 }}
              content={
                <ChartTooltipContent
                  hideIndicator
                  labelFormatter={(_, payload) => String(payload?.[0]?.payload?.paymentMethodName ?? "")}
                  formatter={(_value, _name, entry) => {
                    const method = entry.payload as PaymentMethodTotals;
                    const meta = paymentMethodTypeMeta(method.type);
                    return (
                      <div className="flex w-full flex-col gap-0.5">
                        <span className="flex items-center gap-1.5 text-muted-foreground">
                          <span className="size-2.5 rounded-[2px]" style={{ background: meta.color }} aria-hidden="true" />
                          {meta.label}
                        </span>
                        <span className="flex justify-between gap-4">
                          <span className="text-muted-foreground">Total</span>
                          <span className="font-mono font-medium tabular-nums text-foreground">{formatCurrency(method.amountTotal)}</span>
                        </span>
                        <span className="flex justify-between gap-4">
                          <span className="text-muted-foreground">Pagos</span>
                          <span className="font-mono font-medium tabular-nums text-foreground">{formatInteger(method.paymentCount)}</span>
                        </span>
                      </div>
                    );
                  }}
                />
              }
            />
            <Bar dataKey="amountTotal" radius={[0, 4, 4, 0]} maxBarSize={22}>
              {methods.map((method) => (
                <Cell key={method.paymentMethodId} fill={paymentMethodTypeMeta(method.type).color} />
              ))}
              <LabelList
                dataKey="amountTotal"
                position="right"
                offset={8}
                className="fill-muted-foreground"
                fontSize={12}
                formatter={(value: unknown) => (typeof value === "number" ? formatCurrency(value) : "")}
              />
            </Bar>
          </BarChart>
        </ChartContainer>
      )}
    </section>
  );
}
