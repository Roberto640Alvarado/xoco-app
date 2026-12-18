import { daysInMonthOf, type MonthRef } from "@/lib/month";
import type { SalesGoalSummaryItem } from "../types/sales-goals.types";

export type SalesGoalRowValues = Pick<SalesGoalSummaryItem, "actualRevenue" | "targetRevenue" | "reachPercent" | "pendingValue">;

function sumOrNull(values: Array<number | null>): number | null {
  if (values.some((value) => value == null)) return null;
  return values.reduce<number>((sum, value) => sum + (value ?? 0), 0);
}

function divideOrNull(numerator: number | null, denominator: number | null): number | null {
  if (numerator == null || !denominator) return null;
  return numerator / denominator;
}

/** Fila "Total mensual" de Venta mensual: suma de las tiendas. */
export function totalSalesGoals(items: SalesGoalSummaryItem[]): SalesGoalRowValues {
  const actualRevenue = items.reduce((sum, item) => sum + item.actualRevenue, 0);
  const targetRevenue = sumOrNull(items.map((item) => item.targetRevenue));
  return {
    actualRevenue,
    targetRevenue,
    reachPercent: divideOrNull(actualRevenue, targetRevenue),
    pendingValue: sumOrNull(items.map((item) => item.pendingValue)),
  };
}

/** Días que faltan del mes contando hoy (0 si el mes no es el actual). */
export function daysLeftIncludingToday(month: MonthRef, now: Date, isCurrentMonth: boolean): number {
  if (!isCurrentMonth) return 0;
  return Math.max(0, daysInMonthOf(month) - now.getDate() + 1);
}
