"use client";

import { useMemo } from "react";
import { Store } from "lucide-react";
import { DataTable, type DataTableColumn } from "@/design-system/components/data-table";
import { formatCurrency, formatPercent } from "@/lib/format";
import { cn } from "cn";
import type { SalesGoalSummaryItem } from "../types/sales-goals.types";
import type { SalesGoalRowValues } from "../lib/sales-goals-totals";

interface SalesRow extends SalesGoalRowValues {
  key: string;
  storeName: string;
  isTotal: boolean;
}

interface MonthlySalesStoreTableProps {
  items: SalesGoalSummaryItem[];
  totals: SalesGoalRowValues;
  /** Encabezado de la columna de venta: el nombre del mes ("Diciembre"). */
  monthColumnLabel: string;
  monthLabel: string;
  isLoading: boolean;
  errorMessage?: string | null;
}

const currencyOrDash = (value: number | null) => (value != null ? formatCurrency(value) : "—");

function ReachCell({ value }: { value: number | null }) {
  if (value == null) return <span className="text-muted-foreground">—</span>;
  return (
    <div className="flex items-center justify-end gap-2.5">
      <div aria-hidden="true" className="hidden h-1.5 w-16 rounded-full bg-muted lg:block">
        <div className={cn("h-1.5 rounded-full", value >= 1 ? "bg-emerald-600" : "bg-[var(--color-chart-1)]")} style={{ width: `${Math.min(value, 1) * 100}%` }} />
      </div>
      <span className="w-12 shrink-0 text-right tabular-nums">{formatPercent(value)}</span>
    </div>
  );
}

/** Venta por tienda del mes: card con título y descripción, la tabla (con Total mensual al final) y el pie. Mismos encabezados de la hoja del Excel. */
export function MonthlySalesStoreTable({ items, totals, monthColumnLabel, monthLabel, isLoading, errorMessage }: MonthlySalesStoreTableProps) {
  const rows = useMemo<SalesRow[]>(
    () =>
      items.length === 0
        ? []
        : [
            ...items.map((item) => ({ ...item, key: String(item.posConfigId), isTotal: false })),
            { ...totals, key: "total", storeName: "Total mensual", isTotal: true },
          ],
    [items, totals],
  );

  const columns = useMemo<DataTableColumn<SalesRow>[]>(
    () => [
      {
        id: "store",
        header: "Tienda",
        label: "Tienda",
        cell: (row) => <span className={cn("font-medium text-foreground", row.isTotal && "font-semibold")}>{row.storeName}</span>,
        mobile: "title",
      },
      { id: "actual", header: monthColumnLabel, label: monthColumnLabel, align: "right", nowrap: true, cell: (row) => <span className="font-semibold tabular-nums">{formatCurrency(row.actualRevenue)}</span> },
      { id: "target", header: "Meta", label: "Meta", align: "right", nowrap: true, cell: (row) => <span className="tabular-nums">{currencyOrDash(row.targetRevenue)}</span> },
      { id: "reach", header: "Alcance", label: "Alcance", align: "right", nowrap: true, cell: (row) => <ReachCell value={row.reachPercent} /> },
      { id: "pending", header: "Valor Pendiente", label: "Valor Pendiente", align: "right", nowrap: true, cell: (row) => <span className="tabular-nums text-muted-foreground">{currencyOrDash(row.pendingValue)}</span> },
    ],
    [monthColumnLabel],
  );

  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
      <div className="flex min-w-0 items-center gap-3 p-4 sm:p-5">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
          <Store className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-foreground">Venta por tienda</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Venta real de <span className="capitalize">{monthLabel}</span> contra la meta y lo que falta para llegar.
          </p>
        </div>
      </div>
      <DataTable
        columns={columns}
        rows={rows}
        getRowKey={(row) => row.key}
        isLoading={isLoading}
        emptyMessage={errorMessage ? `No se pudo cargar la venta mensual: ${errorMessage}` : "Sin tiendas activas."}
        itemLabel={{ singular: "fila", plural: "filas" }}
        columnFilters={false}
        defaultPageSize={25}
        getRowClassName={(row) => (row.isTotal ? "bg-muted/50 font-semibold hover:bg-muted/50" : undefined)}
        className="rounded-none border-0 border-t"
      />
    </section>
  );
}
