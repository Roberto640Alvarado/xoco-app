"use client";

import { useMemo, useState } from "react";
import { ListOrdered } from "lucide-react";
import { DataTable, type DataTableColumn } from "@/design-system/components/data-table";
import { SegmentedControl } from "@/design-system/components/segmented-control";
import { formatCurrency, formatInteger, todayIsoDate } from "@/lib/format";
import { DayDateCell, weekdayName } from "@/features/sales/components/day-date-cell";
import type { DailySalesPoint } from "@/features/sales/types/sales.types";
import { cn } from "cn";

interface VisitsDailyTableProps {
  data: DailySalesPoint[];
  bestDate: string | null;
  isLoading: boolean;
}

type VisitsOrder = "recent" | "most" | "least";

const ORDER_OPTIONS = [
  { value: "recent" as const, label: "Recientes" },
  { value: "most" as const, label: "Más visitas" },
  { value: "least" as const, label: "Menos visitas" },
];


/** Órdenes del día con una barra cuyo largo es la cantidad (la barra llena = el día con más órdenes del rango). */
function OrdersCell({ value, max }: { value: number; max: number }) {
  const width = max > 0 ? (value / max) * 100 : 0;
  return (
    <div className="flex items-center gap-3">
      <span className={cn("w-10 shrink-0 text-right font-semibold tabular-nums", value === 0 && "text-muted-foreground")}>
        {formatInteger(value)}
      </span>
      <div aria-hidden="true" className="hidden h-2 flex-1 rounded-full bg-muted md:block">
        <div className="h-2 rounded-full bg-[var(--color-chart-1)]" style={{ width: `${width}%` }} />
      </div>
    </div>
  );
}

/**
 * Detalle por día de Visitas: una card con título y descripción, la tabla
 * (fecha, día, visitas con su barra, venta en caja y ticket promedio; en
 * móvil, tarjetas) y al pie el total, filas por página y la paginación.
 */
export function VisitsDailyTable({ data, bestDate, isLoading }: VisitsDailyTableProps) {
  const [order, setOrder] = useState<VisitsOrder>("recent");
  const today = todayIsoDate();

  const rows = useMemo(() => {
    const copy = [...data];
    if (order === "most") return copy.sort((a, b) => b.orderCount - a.orderCount);
    if (order === "least") return copy.filter((point) => point.orderCount > 0).sort((a, b) => a.orderCount - b.orderCount);
    return copy.reverse();
  }, [data, order]);

  const maxOrders = useMemo(() => data.reduce((max, point) => Math.max(max, point.orderCount), 0), [data]);

  const columns = useMemo<DataTableColumn<DailySalesPoint>[]>(
    () => [
      {
        id: "date",
        header: "Fecha",
        label: "Fecha",
        cell: (row) => <DayDateCell date={row.date} isBest={row.date === bestDate} isToday={row.date === today} />,
        className: "w-[24%]",
        mobile: "title",
      },
      {
        id: "weekday",
        header: "Día",
        label: "Día",
        cell: (row) => <span className="text-muted-foreground">{weekdayName(row.date)}</span>,
        nowrap: true,
        className: "w-[13%]",
        mobile: "hidden",
      },
      {
        id: "orders",
        header: "Visitas (órdenes)",
        label: "Visitas",
        cell: (row) => <OrdersCell value={row.orderCount} max={maxOrders} />,
        nowrap: true,
      },
      {
        id: "revenue",
        header: "Venta en caja",
        label: "Venta en caja",
        cell: (row) => <span className="tabular-nums text-foreground">{formatCurrency(row.totalRevenue)}</span>,
        align: "right",
        nowrap: true,
        className: "w-[15%]",
      },
      {
        id: "ticket",
        header: "Ticket promedio",
        label: "Ticket promedio",
        cell: (row) => (
          <span className="tabular-nums text-muted-foreground">{row.orderCount > 0 ? formatCurrency(row.totalRevenue / row.orderCount) : "—"}</span>
        ),
        align: "right",
        nowrap: true,
        className: "w-[15%]",
      },
    ],
    [bestDate, today, maxOrders],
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
            <p className="mt-0.5 text-sm text-muted-foreground">Visitas, venta en caja y ticket promedio de cada día del rango.</p>
          </div>
        </div>
        <SegmentedControl options={ORDER_OPTIONS} value={order} onChange={setOrder} ariaLabel="Ordenar los días" className="self-start sm:self-auto" />
      </div>

      <DataTable
        columns={columns}
        rows={rows}
        getRowKey={(row) => row.date}
        isLoading={isLoading}
        emptyMessage="Sin visitas en el rango seleccionado"
        itemLabel={{ singular: "día", plural: "días" }}
        columnFilters={false}
        getRowClassName={(row) => (row.date === bestDate ? "bg-[var(--color-chart-1)]/[0.04]" : undefined)}
        className="rounded-none border-0 border-t"
      />
    </section>
  );
}
