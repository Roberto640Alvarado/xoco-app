"use client";

import { AlertTriangle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { ALL_REPORT_SECTIONS, REPORT_SECTIONS } from "../lib/report-sections";
import type { WeeklyReportKpis, WeeklyReportSection } from "../types/weekly-reports.types";
import { KpiSectionContent } from "./kpi-section-content";

interface WeeklyKpisProps {
  kpis: WeeklyReportKpis | undefined;
  isLoading?: boolean;
  errorMessage?: string | null;
  /** Nota corta de dónde salen los números (en vivo o congelados al publicar). */
  caption: string;
  /** Secciones a mostrar (las que se marcaron en la Pizarra). Por defecto, todas. */
  sections?: readonly WeeklyReportSection[];
}

/** Aviso cuando Odoo no dejó calcular alguna parte. */
export function KpisUnavailableNotice({ kpis }: { kpis: WeeklyReportKpis }) {
  if (kpis.unavailable.length === 0) return null;
  return (
    <p role="status" className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-800 dark:text-amber-200">
      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      No se pudo calcular: {kpis.unavailable.join(", ")}. El resto de los números sí está completo.
    </p>
  );
}

/**
 * Números de la semana de UNA tienda, tal como los ve la tienda: solo las
 * secciones marcadas, de lo general a lo particular (resumen, lo más
 * importante, metas, venta por día, pagos y productos). Todo sale de los
 * reportes del panel, sin preguntarle a la IA.
 */
export function WeeklyKpis({ kpis, isLoading, errorMessage, caption, sections = ALL_REPORT_SECTIONS }: WeeklyKpisProps) {
  if (isLoading) {
    return (
      <div className="@container flex flex-col gap-3" aria-busy="true" aria-label="Cargando números de la semana">
        <div className="grid gap-3 @lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-36 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-40 rounded-2xl" />
      </div>
    );
  }
  if (errorMessage || !kpis) {
    return (
      <p role="alert" className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        {errorMessage ?? "No se pudieron calcular los números de la semana."}
      </p>
    );
  }

  const shown = REPORT_SECTIONS.filter((section) => sections.includes(section.key));
  // Pagos y productos van lado a lado cuando hay espacio.
  const sideBySide = shown.filter((section) => section.key === "pagos" || section.key === "productos");
  const stacked = shown.filter((section) => section.key !== "pagos" && section.key !== "productos");

  return (
    <div className="@container flex min-w-0 flex-col gap-6">
      <KpisUnavailableNotice kpis={kpis} />

      {stacked.map((section) => (
        <section key={section.key} aria-label={section.title} className="flex min-w-0 flex-col gap-3">
          {section.key !== "resumen" && (
            <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <section.icon className="size-4 text-muted-foreground" aria-hidden="true" />
              {section.title}
            </h3>
          )}
          <KpiSectionContent kpis={kpis} section={section.key} />
        </section>
      ))}

      {sideBySide.length > 0 && (
        <div className={sideBySide.length === 2 ? "grid min-w-0 gap-4 @3xl:grid-cols-2" : "grid min-w-0 gap-4"}>
          {sideBySide.map((section) => (
            <section key={section.key} aria-label={section.title} className="flex min-w-0 flex-col gap-3 rounded-2xl border border-border bg-card p-3 sm:p-4">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                <section.icon className="size-4 text-muted-foreground" aria-hidden="true" />
                {section.title}
              </h3>
              <KpiSectionContent kpis={kpis} section={section.key} />
            </section>
          ))}
        </div>
      )}

      <p className="text-[11px] text-muted-foreground">{caption}</p>
    </div>
  );
}
