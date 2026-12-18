import type { WholesaleGoalSummaryItem } from "../types/wholesale-goals.types";

export type WholesaleRowValues = Pick<WholesaleGoalSummaryItem, "actualRevenue" | "targetRevenue" | "reachPercent" | "pendingValue">;

function sumOrNull(values: Array<number | null>): number | null {
  if (values.some((value) => value == null)) return null;
  return values.reduce<number>((sum, value) => sum + (value ?? 0), 0);
}

function divideOrNull(numerator: number | null, denominator: number | null): number | null {
  if (numerator == null || !denominator) return null;
  return numerator / denominator;
}

/** Fila "Total mayoreo": suma de los clientes. */
export function totalWholesale(items: WholesaleGoalSummaryItem[]): WholesaleRowValues {
  const actualRevenue = items.reduce((sum, item) => sum + item.actualRevenue, 0);
  const targetRevenue = sumOrNull(items.map((item) => item.targetRevenue));
  return {
    actualRevenue,
    targetRevenue,
    reachPercent: divideOrNull(actualRevenue, targetRevenue),
    pendingValue: sumOrNull(items.map((item) => item.pendingValue)),
  };
}
