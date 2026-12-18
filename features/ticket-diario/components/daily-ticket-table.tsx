"use client";

import { CalendarDays } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TableSkeletonRows } from "@/components/ui/table-skeleton";
import { formatCurrency, formatShortDate } from "@/lib/format";
import { averageTicketOf } from "../types/ticket-diario.types";
import type { DailySalesPoint } from "@/features/sales/types/sales.types";

interface DailyTicketTableProps {
  title: string;
  data: DailySalesPoint[] | undefined;
  isLoading: boolean;
  isError: boolean;
  errorMessage?: string;
}

// Una de las 3 tablas de "Ticket Detallado" (mes ancla / mes anterior /
// mes ante-anterior) — mismo dato que Tráfico Diario/Venta Diaria, pero
// mostrando el ticket promedio (venta/órdenes) de cada día.
export function DailyTicketTable({ title, data, isLoading, isError, errorMessage }: DailyTicketTableProps) {
  const points = data ?? [];
  // Promedio del PERÍODO completo (venta total / órdenes totales, no el
  // promedio simple de los promedios diarios) — mismo criterio "blended"
  // que evita que un día con pocas órdenes pese igual que uno con muchas.
  const periodTotals = points.reduce(
    (acc, point) => ({ orders: acc.orders + point.orderCount, revenue: acc.revenue + point.totalRevenue }),
    { orders: 0, revenue: 0 },
  );
  const periodAverage = periodTotals.orders > 0 ? periodTotals.revenue / periodTotals.orders : null;

  return (
    <section className="flex flex-col rounded-2xl border border-border bg-card p-4 shadow-xs">
      <div className="mb-3 flex min-w-0 items-center gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
          <CalendarDays className="size-4" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h3 className="text-sm font-semibold capitalize text-foreground">{title}</h3>
          <p className="text-xs text-muted-foreground">
            {isLoading || isError ? "Ticket por día" : `Promedio del mes: ${periodAverage != null ? formatCurrency(periodAverage) : "—"}`}
          </p>
        </div>
      </div>

      <div className="max-h-80 overflow-y-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Día</TableHead>
              <TableHead>Ticket promedio</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableSkeletonRows rows={6} columns={2} />
            ) : isError ? (
              <TableRow>
                <TableCell colSpan={2} className="text-center text-destructive">
                  No se pudo cargar{errorMessage ? `: ${errorMessage}` : "."}
                </TableCell>
              </TableRow>
            ) : points.length === 0 ? (
              <TableRow>
                <TableCell colSpan={2} className="text-center text-muted-foreground">
                  Sin datos.
                </TableCell>
              </TableRow>
            ) : (
              points.map((point) => {
                const ticket = averageTicketOf(point);
                return (
                  <TableRow key={point.date}>
                    <TableCell>{formatShortDate(point.date)}</TableCell>
                    <TableCell>{ticket != null ? formatCurrency(ticket) : "—"}</TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </section>
  );
}
