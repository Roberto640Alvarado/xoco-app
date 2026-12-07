"use client";

import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "@/store/auth-store";
import { fetchWeeklyReportAccess } from "../api/weekly-reports.api";
import { weeklyReportKeys } from "../lib/query-keys";

/** Tiendas cuyos Vendedores ven el Informe semanal. */
export function useWeeklyReportAccess() {
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const role = useAuthStore((state) => state.user?.role);
  return useQuery({
    queryKey: weeklyReportKeys.access,
    queryFn: fetchWeeklyReportAccess,
    // Planta no usa el informe semanal.
    enabled: isHydrated && !!role && role !== "PLANTA",
    staleTime: 60_000,
    refetchOnWindowFocus: true,
  });
}

/**
 * ¿Este usuario ve el Informe semanal? Admin/Finanzas no dependen de esto;
 * el Vendedor solo si habilitaron su tienda. Mientras carga, el Vendedor se
 * trata como "no habilitado" (`isLoading` evita el parpadeo).
 */
export function useCanSeeWeeklyReport(): { canSee: boolean; isLoading: boolean } {
  const user = useAuthStore((state) => state.user);
  const { data, isLoading } = useWeeklyReportAccess();
  if (!user) return { canSee: false, isLoading };
  if (user.role !== "VENDEDOR") return { canSee: true, isLoading: false };
  const enabled = user.posConfigId != null && (data?.enabledPosConfigIds.includes(user.posConfigId) ?? false);
  return { canSee: enabled, isLoading };
}
