"use client";

import { useMemo } from "react";
import { ArrowDownRight, ArrowUpRight, Store } from "lucide-react";
import { DataTable, type DataTableColumn } from "@/design-system/components/data-table";
import { formatCurrency, formatPercent } from "@/lib/format";
import { cn } from "cn";
import type { TicketGoalSummaryItem } from "../types/ticket-goals.types";
import type { TicketRowValues } from "../lib/ticket-goals-average";

interface TicketRow extends TicketRowValues {
  key: string;
  storeName: string;
  isTotal: boolean;
}

interface AverageTicketStoreTableProps {
  items: TicketGoalSummaryItem[];
  average: TicketRowValues;
  monthColumnLabel: string;
  monthLabel: string;
  isLoading: boolean;
  errorMessage?: string | null;
}

function DifferenceCell({ value }: { value: number | null }) {
  if (value == null) return <span className="text-muted-foreground">—</span>;
  const up = value >= 0;
  const Icon = up ? ArrowUpRight : ArrowDownRight;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium tabular-nums",
        up ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "bg-amber-500/15 text-amber-800 dark:text-amber-200",
      )}
    >
      <Icon className="size-3.5" aria-hidden="true" />
      {up ? "+" : "−"}
      {formatCurrency(Math.abs(value))}
    </span>
  );
}

/** Ticket promedio por tienda: card con título y descripción, la tabla (con "Promedio" al final) y el pie. Mismos encabezados del Excel. */
export function AverageTicketStoreTable({ items, average, monthColumnLabel, monthLabel, isLoading, errorMessage }: AverageTicketStoreTableProps) {
  const rows = useMemo<TicketRow[]>(
    () =>
      items.length === 0
        ? []
        : [
            ...items.map((item) => ({ ...item, key: String(item.posConfigId), isTotal: false })),
            { ...average, key: "average", storeName: "Promedio", isTotal: true },
          ],
    [items, average],
  );

  const columns = useMemo<DataTableColumn<TicketRow>[]>(
    () => [
      {
        id: "store",
        header: "Tienda",
        label: "Tienda",
        cell: (row) => <span className={cn("font-medium text-foreground", row.isTotal && "font-semibold")}>{row.storeName}</span>,
        mobile: "title",
      },
      { id: "actual", header: monthColumnLabel, label: monthColumnLabel, align: "right", nowrap: true, cell: (row) => <span className="font-semibold tabular-nums">{formatCurrency(row.actualAverageTicket)}</span> },
      {
        id: "target",
        header: "Meta",
        label: "Meta",
        align: "right",
        nowrap: true,
        cell: (row) => <span className="tabular-nums">{row.targetAverageTicket != null ? formatCurrency(row.targetAverageTicket) : "—"}</span>,
      },
      { id: "difference", header: "Diferencia", label: "Diferencia", align: "right", nowrap: true, cell: (row) => <DifferenceCell value={row.difference} /> },
      {
        id: "reach",
        header: "Cumplimiento",
        label: "Cumplimiento",
        align: "right",
        nowrap: true,
        cell: (row) => <span className="tabular-nums text-muted-foreground">{formatPercent(row.reachPercent)}</span>,
      },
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
          <h2 className="text-base font-semibold text-foreground">Ticket por tienda</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Ticket promedio de <span className="capitalize">{monthLabel}</span> de cada tienda contra su meta.
          </p>
        </div>
      </div>
      <DataTable
        columns={columns}
        rows={rows}
        getRowKey={(row) => row.key}
        isLoading={isLoading}
        emptyMessage={errorMessage ? `No se pudo cargar el ticket promedio: ${errorMessage}` : "Sin tiendas activas."}
        itemLabel={{ singular: "fila", plural: "filas" }}
        columnFilters={false}
        defaultPageSize={25}
        getRowClassName={(row) => (row.isTotal ? "bg-muted/50 font-semibold hover:bg-muted/50" : undefined)}
        className="rounded-none border-0 border-t"
      />
    </section>
  );
}
