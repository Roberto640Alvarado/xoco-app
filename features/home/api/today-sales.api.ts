import { apiGet } from "@/lib/api/client";
import type { PlantSummary, TodaySales } from "../types/today-sales.types";
import { DEFAULT_COMPARE, type CompareChoice } from "../lib/today-compare";

export function fetchTodaySales(choice: CompareChoice = DEFAULT_COMPARE) {
  const params = choice.compare === "fecha" ? { compare: choice.compare, compareDate: choice.date } : { compare: choice.compare };
  return apiGet<TodaySales>("/sales/today", { params });
}

export function fetchPlantSummary() {
  return apiGet<PlantSummary>("/inventory/requests/summary");
}
