"use client";

import { CircleCheckBig, ClipboardList, Hourglass, Timer } from "lucide-react";
import { KpiCard } from "@/design-system/components/kpi-card";
import { formatInteger } from "@/lib/format";
import { formatDeliveryTime, summarizeRequests } from "../lib/requests-summary";
import type { Viewer } from "../lib/request-status";
import type { StockRequest } from "../types/stock-request.types";

interface RequestsKpisProps {
  requests: StockRequest[];
  viewer: Viewer;
  /** Vendedor y Planta ven cuántas esperan algo de ellos. */
  showMine: boolean;
  isLoading: boolean;
  isError: boolean;
}

/** Cuántas hay, cuántas siguen abiertas, si se despachan completas y cuánto tardan en llegar. */
export function RequestsKpis({ requests, viewer, showMine, isLoading, isError }: RequestsKpisProps) {
  const summary = summarizeRequests(requests, viewer);
  const completeRate = summary.dispatched > 0 ? Math.round((summary.dispatchedComplete / summary.dispatched) * 100) : null;

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <KpiCard
        label="Solicitudes"
        icon={ClipboardList}
        value={formatInteger(summary.total)}
        footnote={`${summary.received} recibida${summary.received === 1 ? "" : "s"} · ${summary.cancelled} cancelada${summary.cancelled === 1 ? "" : "s"}`}
        isLoading={isLoading}
        isError={isError}
      />
      <KpiCard
        label="Abiertas"
        icon={Hourglass}
        value={formatInteger(summary.open)}
        footnote={
          showMine && summary.needsMe > 0
            ? `${summary.needsMe} ${summary.needsMe === 1 ? "espera" : "esperan"} algo de ti`
            : summary.open === 0
              ? "Ninguna pendiente"
              : `${summary.inTransit} en camino`
        }
        tone={showMine && summary.needsMe > 0 ? "down" : "muted"}
        isLoading={isLoading}
        isError={isError}
      />
      <KpiCard
        label="Despacho completo"
        icon={CircleCheckBig}
        value={completeRate == null ? "—" : `${completeRate}%`}
        footnote={
          summary.dispatched > 0
            ? `${summary.dispatchedComplete} de ${summary.dispatched} despachadas sin faltantes`
            : "Aún no hay despachos"
        }
        isLoading={isLoading}
        isError={isError}
      />
      <KpiCard
        label="Tiempo de entrega"
        icon={Timer}
        value={summary.averageDeliveryHours == null ? "—" : formatDeliveryTime(summary.averageDeliveryHours)}
        footnote="Promedio de pedida a recibida"
        isLoading={isLoading}
        isError={isError}
      />
    </div>
  );
}
