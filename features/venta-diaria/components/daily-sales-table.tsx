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
import type { DailySalesPoint } from "@/features/sales/types/sales.types";

interface DailySalesTableProps {
  title: string;
  data: DailySalesPoint[] | undefined;
  isLoading: boolean;
  isError: boolean;
  errorMessage?: string;
}

// Una de las 3 tablas de "Venta Diaria" (mes ancla / mes anterior / mes
// ante-anterior) — mismo dato que Tráfico Diario, solo que en dólares
// (totalRevenue) en vez de cantidad de órdenes.
export function DailySalesTable({ title, data, isLoading, isError, errorMessage }: DailySalesTableProps) {
  const points = data ?? [];
  const total = points.reduce((sum, point) => sum + point.totalRevenue, 0);

  return (
    <section className="flex flex-col rounded-2xl border border-border bg-card p-4 shadow-xs">
      <div className="mb-3 flex min-w-0 items-center gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
          <CalendarDays className="size-4" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h3 className="text-sm font-semibold capitalize text-foreground">{title}</h3>
          <p className="text-xs text-muted-foreground">{isLoading || isError ? "Venta por día" : `Total: ${formatCurrency(total)}`}</p>
        </div>
      </div>

      <div className="max-h-80 overflow-y-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Día</TableHead>
              <TableHead>Venta</TableHead>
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
              points.map((point) => (
                <TableRow key={point.date}>
                  <TableCell>{formatShortDate(point.date)}</TableCell>
                  <TableCell>{formatCurrency(point.totalRevenue)}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </section>
  );
}
