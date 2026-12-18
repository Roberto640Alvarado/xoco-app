import type { GoalSummaryItem } from "../types/goals.types";

export type GoalRowValues = Pick<
  GoalSummaryItem,
  "actualOrders" | "targetOrders" | "reachPercent" | "missingOrders" | "dailyNeededOrders" | "projectedOrders" | "projectedReachPercent"
>;

export interface TrafficGoalsTotals extends GoalRowValues {
  /** Días que faltan del mes (0 si el mes ya cerró). */
  daysLeft: number;
}

function sumOrNull(values: Array<number | null>): number | null {
  if (values.some((value) => value == null)) return null;
  return values.reduce<number>((sum, value) => sum + (value ?? 0), 0);
}

function divideOrNull(numerator: number | null, denominator: number | null): number | null {
  if (numerator == null || !denominator) return null;
  return numerator / denominator;
}

/** Fila "Total mensual" de Tráfico de tiendas: suma de las tiendas. */
export function totalTrafficGoals(items: GoalSummaryItem[]): TrafficGoalsTotals {
  const actualOrders = items.reduce((sum, item) => sum + item.actualOrders, 0);
  const targetOrders = sumOrNull(items.map((item) => item.targetOrders));
  const projectedOrders = items.reduce((sum, item) => sum + item.projectedOrders, 0);
  const first = items[0];
  return {
    actualOrders,
    targetOrders,
    reachPercent: divideOrNull(actualOrders, targetOrders),
    missingOrders: sumOrNull(items.map((item) => item.missingOrders)),
    dailyNeededOrders: sumOrNull(items.map((item) => item.dailyNeededOrders)),
    projectedOrders,
    projectedReachPercent: divideOrNull(projectedOrders, targetOrders),
    daysLeft: first && first.isCurrentMonth ? Math.max(0, first.daysInMonth - first.daysElapsed) : 0,
  };
}
