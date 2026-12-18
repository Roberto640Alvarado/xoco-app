"use client";

import { useMemo, useState } from "react";
import { ListOrdered } from "lucide-react";
import { DataTable, type DataTableColumn } from "@/design-system/components/data-table";
import { SegmentedControl } from "@/design-system/components/segmented-control";
import { formatCurrency, formatInteger, todayIsoDate } from "@/lib/format";
import { cn } from "cn";
import type { DailySalesPoint } from "../types/sales.types";
import { DayDateCell, weekdayName } from "./day-date-cell";

type SalesOrder = "recent" | "most" | "least";

const ORDER_OPTIONS = [
  { value: "recent" as const, label: "Recientes" },
  { value: "most" as const, label: "Más venta" },
  { value: "least" as const, label: "Menos venta" },
];

interface DailySalesTableProps {
  data: DailySalesPoint[];
  isLoading: boolean;
}

/** Detalle por día del Resumen de ventas: card con título y descripción, la tabla (en móvil, tarjetas) y el pie con la paginación. */
export function DailySalesTable({ data, isLoading }: DailySalesTableProps) {
  const [order, setOrder] = useState<SalesOrder>("recent");
  const today = todayIsoDate();

  const bestDate = useMemo(
    () => data.reduce<DailySalesPoint | null>((top, p) => (p.totalRevenue > 0 && (!top || p.totalRevenue > top.totalRevenue) ? p : top), null)?.date ?? null,
    [data],
  );

  const rows = useMemo(() => {
    const copy = [...data];
    if (order === "most") return copy.sort((a, b) => b.totalRevenue - a.totalRevenue);
    if (order === "least") return copy.filter((p) => p.totalRevenue > 0).sort((a, b) => a.totalRevenue - b.totalRevenue);
    return copy.reverse();
  }, [data, order]);

  const columns = useMemo<DataTableColumn<DailySalesPoint>[]>(
    () => [
      {
        id: "date",
        header: "Fecha",
        label: "Fecha",
        cell: (row) => <DayDateCell date={row.date} isBest={row.date === bestDate} isToday={row.date === today} />,
        className: "w-[22%]",
        mobile: "title",
      },
      {
        id: "weekday",
        header: "Día",
        label: "Día",
        cell: (row) => <span className="text-muted-foreground">{weekdayName(row.date)}</span>,
        nowrap: true,
        mobile: "hidden",
      },
      {
        id: "orders",
        header: "Órdenes",
        label: "Órdenes",
        cell: (row) => <span className="tabular-nums">{formatInteger(row.orderCount)}</span>,
        align: "right",
        nowrap: true,
      },
      {
        id: "gross",
        header: "Ingresos brutos",
        label: "Ingresos brutos",
        cell: (row) => <span className={cn("font-semibold tabular-nums", row.totalRevenue === 0 && "text-muted-foreground")}>{formatCurrency(row.totalRevenue)}</span>,
        align: "right",
        nowrap: true,
      },
      {
        id: "tax",
        header: "IVA",
        label: "IVA",
        cell: (row) => <span className="tabular-nums text-muted-foreground">{formatCurrency(row.totalTax)}</span>,
        align: "right",
        nowrap: true,
      },
      {
        id: "net",
        header: "Ingresos netos",
        label: "Ingresos netos",
        cell: (row) => <span className="tabular-nums">{formatCurrency(row.totalRevenue - row.totalTax)}</span>,
        align: "right",
        nowrap: true,
      },
      {
        id: "average",
        header: "Venta promedio",
        label: "Venta promedio",
        cell: (row) => (
          <span className="tabular-nums text-muted-foreground">{row.orderCount > 0 ? formatCurrency(row.totalRevenue / row.orderCount) : "—"}</span>
        ),
        align: "right",
        nowrap: true,
      },
    ],
    [bestDate, today],
  );

  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
      <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
            <ListOrdered className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-foreground">Detalle por día</h2>
            <p className="mt-0.5 text-sm text-muted-foreground">Órdenes, ingresos, IVA y venta promedio de cada día del rango.</p>
          </div>
        </div>
        <SegmentedControl options={ORDER_OPTIONS} value={order} onChange={setOrder} ariaLabel="Ordenar los días" className="self-start sm:self-auto" />
      </div>
      <DataTable
        columns={columns}
        rows={rows}
        getRowKey={(row) => row.date}
        isLoading={isLoading}
        emptyMessage="Sin ventas en el rango seleccionado"
        itemLabel={{ singular: "día", plural: "días" }}
        columnFilters={false}
        getRowClassName={(row) => (row.date === bestDate ? "bg-[var(--color-chart-1)]/[0.04]" : undefined)}
        className="rounded-none border-0 border-t"
      />
    </section>
  );
}
