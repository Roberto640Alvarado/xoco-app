"use client";

import { Lock } from "lucide-react";
import { ChocolateLoader } from "@/design-system/components/chocolate-loader";
import { useCanSeeWeeklyReport } from "../hooks/use-weekly-report-access";

/**
 * Defensa de cliente para el Vendedor: si su tienda no tiene habilitado el
 * Informe semanal, no se muestra la pantalla aunque llegue por URL directa.
 * La API igual responde 403.
 */
export function WeeklyReportAccessGate({ children }: { children: React.ReactNode }) {
  const { canSee, isLoading } = useCanSeeWeeklyReport();

  if (isLoading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <ChocolateLoader />
      </div>
    );
  }

  if (!canSee) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 rounded-xl border border-border bg-card p-8 text-center">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <Lock className="h-5 w-5" aria-hidden="true" />
        </span>
        <p className="font-medium text-foreground">El informe semanal todavía no está habilitado para tu tienda</p>
        <p className="max-w-md text-sm text-muted-foreground">Cuando Admin lo habilite, aquí verás cómo le fue a tu tienda cada semana y el mensaje del equipo.</p>
      </div>
    );
  }

  return <>{children}</>;
}
