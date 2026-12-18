import { needsMyAction, type Viewer } from "./request-status";
import type { StockRequest } from "../types/stock-request.types";

export interface RequestsSummary {
  total: number;
  received: number;
  cancelled: number;
  /** Solicitada, en preparación o en camino. */
  open: number;
  inTransit: number;
  /** Abiertas que esperan algo de quien mira. */
  needsMe: number;
  dispatched: number;
  dispatchedComplete: number;
  /** Promedio en horas de pedida a recibida; null si ninguna se ha recibido. */
  averageDeliveryHours: number | null;
}

/** Números de las tarjetas de Solicitudes (sobre lo filtrado por fechas y tienda). */
export function summarizeRequests(requests: StockRequest[], viewer: Viewer): RequestsSummary {
  let received = 0;
  let cancelled = 0;
  let inTransit = 0;
  let needsMe = 0;
  let dispatched = 0;
  let dispatchedComplete = 0;
  let deliveryHours = 0;
  let deliveries = 0;

  for (const request of requests) {
    if (request.status === "RECIBIDA") received += 1;
    if (request.status === "CANCELADA") cancelled += 1;
    if (request.status === "EN_CAMINO") inTransit += 1;
    if (needsMyAction(viewer, request)) needsMe += 1;
    if (request.dispatch) {
      dispatched += 1;
      if (request.dispatch === "COMPLETO") dispatchedComplete += 1;
    }
    if (request.status === "RECIBIDA" && request.receivedAt) {
      const hours = (new Date(request.receivedAt).getTime() - new Date(request.createdAt).getTime()) / 3_600_000;
      if (hours >= 0) {
        deliveryHours += hours;
        deliveries += 1;
      }
    }
  }

  return {
    total: requests.length,
    received,
    cancelled,
    open: requests.length - received - cancelled,
    inTransit,
    needsMe,
    dispatched,
    dispatchedComplete,
    averageDeliveryHours: deliveries > 0 ? deliveryHours / deliveries : null,
  };
}

/** 5.2 h -> "5 h"; 30 h -> "1.3 días". */
export function formatDeliveryTime(hours: number): string {
  if (hours < 24) return `${Math.max(1, Math.round(hours))} h`;
  const days = hours / 24;
  return `${days.toFixed(1).replace(/\.0$/, "")} ${days < 1.05 ? "día" : "días"}`;
}
