"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { DEFAULT_COMPARE, type CompareChoice } from "../lib/today-compare";
import { fetchPlantSummary, fetchTodaySales } from "../api/today-sales.api";

/** Ventas y visitas de hoy contra el día elegido; se actualiza sola cada 2 minutos mientras Inicio esté abierto. */
export function useTodaySales(enabled: boolean, choice: CompareChoice = DEFAULT_COMPARE) {
  return useQuery({
    queryKey: ["home", "today-sales", choice.compare, choice.date ?? null],
    queryFn: () => fetchTodaySales(choice),
    placeholderData: keepPreviousData,
    enabled,
    refetchInterval: 2 * 60_000,
    refetchOnWindowFocus: true,
  });
}

/** Pedidos a planta para el Inicio de Planta; se actualiza cada minuto. */
export function usePlantSummary(enabled: boolean) {
  return useQuery({
    queryKey: ["home", "plant-summary"],
    queryFn: fetchPlantSummary,
    enabled,
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
  });
}
