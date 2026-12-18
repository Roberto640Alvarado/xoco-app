import type { TicketGoalSummaryItem } from "../types/ticket-goals.types";

export type TicketRowValues = Pick<TicketGoalSummaryItem, "actualAverageTicket" | "targetAverageTicket" | "difference" | "reachPercent">;

// A diferencia de Tráfico de tiendas / Venta mensual (donde el total SUMA
// las tiendas), el ticket promedio no se suma: la fila de cierre es un
// PROMEDIO simple entre tiendas (así lo tiene el Excel: "Promedio").
function averageOrNull(values: Array<number | null>): number | null {
  if (values.length === 0 || values.some((value) => value == null)) return null;
  return values.reduce<number>((sum, value) => sum + (value ?? 0), 0) / values.length;
}

export function averageTicketGoals(items: TicketGoalSummaryItem[]): TicketRowValues {
  return {
    actualAverageTicket: averageOrNull(items.map((item) => item.actualAverageTicket)) ?? 0,
    targetAverageTicket: averageOrNull(items.map((item) => item.targetAverageTicket)),
    difference: averageOrNull(items.map((item) => item.difference)),
    reachPercent: averageOrNull(items.map((item) => item.reachPercent)),
  };
}
