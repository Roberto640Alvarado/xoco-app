"use client";

import type { ReactNode } from "react";
import { SectionCard } from "@/design-system/components/section-card";
import { guideRoleFor } from "@/features/inventory-guide/content";
import { useAuthStore } from "@/store/auth-store";
import { briefFor, REPORT_GUIDES, type ReportPageKey } from "../content";
import { PageGuideBar, type PageGuideVariant } from "./page-guide-bar";

interface ReportHeaderProps {
  page: ReportPageKey;
  /** Los controles de la sección: fechas, tienda, botones y exportar. */
  children?: ReactNode;
  /** "card" (por defecto): la card del tour arriba del encabezado. "inline":
   * sin card; los íconos de tour y ⓘ van al final de los controles. */
  guide?: PageGuideVariant;
}

/**
 * Encabezado estándar de las secciones de reportes: la card del tour guiado
 * (o, con `guide="inline"`, solo sus íconos dentro de los controles)
 * y, debajo, la SectionCard con ícono, título, una frase corta según el rol y
 * los controles de la pantalla. Es lo primero de cada reporte; el tour usa su
 * ancla `report-header` y los bloques que le siguen.
 */
export function ReportHeader({ page, children, guide: guideVariant = "card" }: ReportHeaderProps) {
  const role = guideRoleFor(useAuthStore((state) => state.user?.role));
  const guide = REPORT_GUIDES[page];
  if (guideVariant === "inline") {
    return (
      <SectionCard
        icon={guide.icon}
        title={guide.title}
        description={briefFor(page, role)}
        tourId="report-header"
        singleLineControls
        className="sm:flex-col sm:items-stretch xl:flex-row xl:items-center"
      >
        {/* Desde xl todo va en una línea (el texto se acomoda, los botones
            no bajan). Más angosto, los controles pasan a su propia fila
            debajo del título, y la ayuda (tour y ⓘ) siempre queda al final. */}
        <div className="flex w-full items-start gap-2 xl:w-auto">
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2 xl:flex-nowrap xl:justify-end">{children}</div>
          <div className="flex shrink-0 items-center">
            <PageGuideBar page={page} variant="inline" />
          </div>
        </div>
      </SectionCard>
    );
  }
  return (
    <>
      <PageGuideBar page={page} />
      <SectionCard icon={guide.icon} title={guide.title} description={briefFor(page, role)} tourId="report-header">
        {children}
      </SectionCard>
    </>
  );
}
