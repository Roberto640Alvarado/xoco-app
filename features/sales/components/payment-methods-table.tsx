"use client";

import { useMemo } from "react";
import { Rows3 } from "lucide-react";
import { DataTable, type DataTableColumn } from "@/design-system/components/data-table";
import { formatCurrency, formatInteger, formatPercent } from "@/lib/format";
import { cn } from "cn";
import type { PaymentMethodTotals } from "../types/sales.types";
import { paymentMethodTypeMeta } from "../utils/payment-method-type";

interface MethodRow {
  key: string;
  name: string;
  type: string | null;
  paymentCount: number;
  amountTotal: number;
  isTotal: boolean;
}

interface PaymentMethodsTableProps {
  methods: PaymentMethodTotals[];
  total: { paymentCount: number; amountTotal: number } | undefined;
  isLoading: boolean;
}

/** Detalle por método de pago: card con título y descripción, la tabla (con el total al final) y el pie. */
export function PaymentMethodsTable({ methods, total, isLoading }: PaymentMethodsTableProps) {
  const grandTotal = total?.amountTotal ?? 0;

  const rows = useMemo<MethodRow[]>(
    () =>
      methods.length === 0
        ? []
        : [
            ...methods.map((m) => ({ key: String(m.paymentMethodId), name: m.paymentMethodName, type: m.type, paymentCount: m.paymentCount, amountTotal: m.amountTotal, isTotal: false })),
            { key: "total", name: "Total", type: null, paymentCount: total?.paymentCount ?? 0, amountTotal: grandTotal, isTotal: true },
          ],
    [methods, total, grandTotal],
  );

  const columns = useMemo<DataTableColumn<MethodRow>[]>(
    () => [
      {
        id: "method",
        header: "Método",
        label: "Método",
        cell: (row) => <span className={cn("font-medium text-foreground", row.isTotal && "font-semibold")}>{row.name}</span>,
        mobile: "title",
      },
      {
        id: "type",
        header: "Tipo",
        label: "Tipo",
        cell: (row) => {
          if (!row.type) return null;
          const meta = paymentMethodTypeMeta(row.type);
          return (
            <span className="inline-flex items-center gap-1.5 text-muted-foreground">
              <span className="size-2.5 shrink-0 rounded-[2px]" style={{ background: meta.color }} aria-hidden="true" />
              {meta.label}
            </span>
          );
        },
        nowrap: true,
      },
      { id: "count", header: "Pagos", label: "Pagos", align: "right", nowrap: true, cell: (row) => <span className="tabular-nums">{formatInteger(row.paymentCount)}</span> },
      { id: "total", header: "Total", label: "Total", align: "right", nowrap: true, cell: (row) => <span className="font-semibold tabular-nums">{formatCurrency(row.amountTotal)}</span> },
      {
        id: "share",
        header: "% del total",
        label: "% del total",
        align: "right",
        nowrap: true,
        cell: (row) => {
          const share = grandTotal > 0 ? row.amountTotal / grandTotal : null;
          if (share == null) return <span className="text-muted-foreground">—</span>;
          return (
            <span className="inline-flex items-center justify-end gap-2.5">
              {!row.isTotal && (
                <span aria-hidden="true" className="hidden h-1.5 w-16 rounded-full bg-muted lg:block">
                  <span className="block h-1.5 rounded-full bg-[var(--color-chart-1)]" style={{ width: `${share * 100}%` }} />
                </span>
              )}
              <span className="w-12 text-right tabular-nums text-muted-foreground">{formatPercent(share)}</span>
            </span>
          );
        },
      },
    ],
    [grandTotal],
  );

  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
      <div className="flex min-w-0 items-center gap-3 p-4 sm:p-5">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
          <Rows3 className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-foreground">Detalle por método de pago</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">Pagos, total y cuánto representa cada método del total del rango.</p>
        </div>
      </div>
      <DataTable
        columns={columns}
        rows={rows}
        getRowKey={(row) => row.key}
        isLoading={isLoading}
        emptyMessage="Sin ventas en el rango seleccionado"
        itemLabel={{ singular: "fila", plural: "filas" }}
        columnFilters={false}
        defaultPageSize={25}
        getRowClassName={(row) => (row.isTotal ? "bg-muted/50 font-semibold hover:bg-muted/50" : undefined)}
        className="rounded-none border-0 border-t"
      />
    </section>
  );
}
