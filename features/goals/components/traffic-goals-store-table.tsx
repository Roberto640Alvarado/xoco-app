"use client";

import { useMemo } from "react";
import { Store } from "lucide-react";
import { DataTable, type DataTableColumn } from "@/design-system/components/data-table";
import { formatInteger, formatPercent } from "@/lib/format";
import { cn } from "cn";
import type { GoalSummaryItem } from "../types/goals.types";
import type { GoalRowValues } from "../lib/traffic-goals-totals";

interface TrafficRow extends GoalRowValues {
  key: string;
  storeName: string;
  isTotal: boolean;
}

interface TrafficGoalsStoreTableProps {
  items: GoalSummaryItem[];
  totals: GoalRowValues;
  isLoading: boolean;
  errorMessage?: string | null;
  monthLabel: string;
}

const integerOrDash = (value: number | null) => (value != null ? formatInteger(value) : "—");

function ReachCell({ value }: { value: number | null }) {
  if (value == null) return <span className="text-muted-foreground">—</span>;
  const width = Math.min(value, 1) * 100;
  return (
    <div className="flex items-center gap-2.5">
      <span className="w-12 shrink-0 text-right tabular-nums">{formatPercent(value)}</span>
      <div aria-hidden="true" className="hidden h-1.5 w-16 rounded-full bg-muted lg:block">
        <div className={cn("h-1.5 rounded-full", value >= 1 ? "bg-emerald-600" : "bg-[var(--color-chart-1)]")} style={{ width: `${width}%` }} />
      </div>
    </div>
  );
}

// Encabezados EXACTOS de la hoja "Trafico de tiendas " del Excel original — no renombrar.
const COLUMNS: DataTableColumn<TrafficRow>[] = [
  {
    id: "store",
    header: "Tienda",
    label: "Tienda",
    cell: (row) => <span className={cn("font-medium text-foreground", row.isTotal && "font-semibold")}>{row.storeName}</span>,
    mobile: "title",
  },
  { id: "actual", header: "Visitas a la fecha", label: "Visitas a la fecha", align: "right", nowrap: true, cell: (row) => <span className="font-semibold tabular-nums">{formatInteger(row.actualOrders)}</span> },
  { id: "target", header: "Meta del mes", label: "Meta del mes", align: "right", nowrap: true, cell: (row) => <span className="tabular-nums">{integerOrDash(row.targetOrders)}</span> },
  { id: "reach", header: "Alcance", label: "Alcance", nowrap: true, cell: (row) => <ReachCell value={row.reachPercent} /> },
  { id: "missing", header: "Visitas faltantes a la fecha", label: "Visitas faltantes a la fecha", align: "right", nowrap: true, cell: (row) => <span className="tabular-nums">{integerOrDash(row.missingOrders)}</span> },
  { id: "daily", header: "Visitas Diarias Necesarias", label: "Visitas Diarias Necesarias", align: "right", nowrap: true, cell: (row) => <span className="tabular-nums">{integerOrDash(row.dailyNeededOrders)}</span> },
  { id: "projected", header: "Proyección cierre de mes", label: "Proyección cierre de mes", align: "right", nowrap: true, cell: (row) => <span className="tabular-nums">{formatInteger(row.projectedOrders)}</span> },
  { id: "projectedPercent", header: "%", label: "% proyectado", align: "right", nowrap: true, cell: (row) => <span className="tabular-nums text-muted-foreground">{formatPercent(row.projectedReachPercent)}</span> },
];

/** Avance por tienda del mes: card con título y descripción, la tabla (con la fila Total mensual al final) y el pie. */
export function TrafficGoalsStoreTable({ items, totals, isLoading, errorMessage, monthLabel }: TrafficGoalsStoreTableProps) {
  const rows = useMemo<TrafficRow[]>(
    () =>
      items.length === 0
        ? []
        : [
            ...items.map((item) => ({ ...item, key: String(item.posConfigId), isTotal: false })),
            { ...totals, key: "total", storeName: "Total mensual", isTotal: true },
          ],
    [items, totals],
  );

  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
      <div className="flex min-w-0 items-center gap-3 p-4 sm:p-5">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
          <Store className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-foreground">Avance por tienda</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Visitas reales de <span className="capitalize">{monthLabel}</span> contra la meta, con la proyección de cierre.
          </p>
        </div>
      </div>
      <DataTable
        columns={COLUMNS}
        rows={rows}
        getRowKey={(row) => row.key}
        isLoading={isLoading}
        emptyMessage={errorMessage ? `No se pudo cargar el tráfico de tiendas: ${errorMessage}` : "Sin tiendas activas."}
        itemLabel={{ singular: "fila", plural: "filas" }}
        columnFilters={false}
        defaultPageSize={25}
        getRowClassName={(row) => (row.isTotal ? "bg-muted/50 font-semibold hover:bg-muted/50" : undefined)}
        className="rounded-none border-0 border-t"
      />
    </section>
  );
}
