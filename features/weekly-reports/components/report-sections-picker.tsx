"use client";

import { useState } from "react";
import { AlertTriangle, ChevronsDownUp, ChevronsUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckAll, CheckSection } from "@/design-system/components/check-card";
import { ALL_REPORT_SECTIONS, orderSections, REPORT_SECTIONS } from "../lib/report-sections";
import type { WeeklyReportKpis, WeeklyReportSection } from "../types/weekly-reports.types";
import { KpiSectionContent } from "./kpi-section-content";
import { KpisUnavailableNotice } from "./weekly-kpis";

interface ReportSectionsPickerProps {
  kpis: WeeklyReportKpis | undefined;
  isLoading?: boolean;
  errorMessage?: string | null;
  value: WeeklyReportSection[];
  onChange: (sections: WeeklyReportSection[]) => void;
}

/**
 * Los números de la semana, sección por sección y completos (los mismos que
 * verá la tienda). Cada sección tiene su check para agregarla al informe y
 * se puede enrollar para no ocupar espacio. Arriba: "Seleccionar todo",
 * "Enrollar / Desplegar todo" y cuántas se van a agregar.
 */
export function ReportSectionsPicker({ kpis, isLoading, errorMessage, value, onChange }: ReportSectionsPickerProps) {
  const [openSections, setOpenSections] = useState<WeeklyReportSection[]>(ALL_REPORT_SECTIONS);
  const count = value.length;
  const all = count === REPORT_SECTIONS.length ? true : count === 0 ? false : "mixed";
  const allOpen = openSections.length === REPORT_SECTIONS.length;

  function toggleChecked(section: WeeklyReportSection, checked: boolean) {
    onChange(orderSections(checked ? [...value, section] : value.filter((item) => item !== section)));
  }

  function toggleOpen(section: WeeklyReportSection, open: boolean) {
    setOpenSections((current) => (open ? [...current, section] : current.filter((item) => item !== section)));
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <CheckAll checked={all} onChange={(next) => onChange(next ? [...ALL_REPORT_SECTIONS] : [])} label="Seleccionar todo" />
        <Button type="button" variant="ghost" size="sm" onClick={() => setOpenSections(allOpen ? [] : [...ALL_REPORT_SECTIONS])}>
          {allOpen ? <ChevronsDownUp className="size-4" aria-hidden="true" /> : <ChevronsUpDown className="size-4" aria-hidden="true" />}
          {allOpen ? "Enrollar todo" : "Desplegar todo"}
        </Button>
        <p role="status" className="ml-auto text-sm text-muted-foreground">
          {count === 0 ? (
            "Ninguna sección: la tienda solo verá el texto."
          ) : (
            <>
              <span className="font-semibold tabular-nums text-foreground">
                {count} de {REPORT_SECTIONS.length}
              </span>{" "}
              {count === 1 ? "sección se agregará" : "secciones se agregarán"} al informe
            </>
          )}
        </p>
      </div>

      {errorMessage && (
        <p role="alert" className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {errorMessage}
        </p>
      )}
      {kpis && <KpisUnavailableNotice kpis={kpis} />}

      <div role="group" aria-label="Secciones de información" className="flex flex-col gap-3">
        {REPORT_SECTIONS.map((section) => (
          <CheckSection
            key={section.key}
            checked={value.includes(section.key)}
            onCheckedChange={(checked) => toggleChecked(section.key, checked)}
            open={openSections.includes(section.key)}
            onOpenChange={(open) => toggleOpen(section.key, open)}
            title={section.title}
            description={section.description}
            icon={section.icon}
            checkLabels={["Agregar al informe", "Se agregará"]}
          >
            {isLoading ? <Skeleton className="h-28 w-full rounded-xl" /> : kpis ? <KpiSectionContent kpis={kpis} section={section.key} /> : <p className="text-sm text-muted-foreground">Sin datos.</p>}
          </CheckSection>
        ))}
      </div>
    </div>
  );
}
