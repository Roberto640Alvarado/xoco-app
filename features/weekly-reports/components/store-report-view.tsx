"use client";

import type { ReactNode } from "react";
import { BarChart3, CalendarDays } from "lucide-react";
import { Panel } from "@/design-system/components/panel";
import { weekLabel } from "../lib/report-week";
import type { ReportDocument, WeeklyReportKpis, WeeklyReportSection } from "../types/weekly-reports.types";
import { ReportContentView } from "./report-content-view";
import { WeeklyKpis } from "./weekly-kpis";

interface StoreReportViewProps {
  storeName: string;
  weekEnd: string;
  /** Línea bajo la semana (ej. "Publicado el …" o "Vista previa"). */
  subtitle: string;
  kpis: WeeklyReportKpis | null | undefined;
  kpisCaption: string;
  sections: readonly WeeklyReportSection[];
  content: ReportDocument;
  /** Cambia cuando cambia el contenido, para volver a montar el visor. */
  contentKey: string;
  /** Botones a la derecha del encabezado (ej. Copiar). */
  actions?: ReactNode;
  /** Tareas de la semana (checklist), entre el mensaje y los números. */
  checklist?: ReactNode;
}

function hasText(content: ReportDocument): boolean {
  return (content.content ?? []).some((node) => node.type !== "paragraph" || (node.content ?? []).length > 0);
}

/**
 * El informe tal como lo ve la tienda: encabezado de la semana, el mensaje
 * (primero, en su tarjeta), las tareas de la semana y los números de las secciones marcadas. Lo usan la vista del
 * Vendedor y la vista previa de la Pizarra, así lo que se previsualiza es
 * exactamente lo que se publica.
 */
export function StoreReportView({ storeName, weekEnd, subtitle, kpis, kpisCaption, sections, content, contentKey, actions, checklist }: StoreReportViewProps) {
  const showNumbers = sections.length > 0 && kpis;
  const showMessage = hasText(content);

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <section aria-label="Semana" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-gradient-to-br from-primary/10 via-card to-card p-4 sm:p-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
            <CalendarDays className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{storeName}</p>
            <h2 className="text-lg font-semibold text-foreground">Semana {weekLabel(weekEnd)}</h2>
            <p className="text-xs text-muted-foreground">{subtitle}</p>
          </div>
        </div>
        {actions}
      </section>

      {/* El mensaje va primero, en una tarjeta simple sin encabezado. */}
      {showMessage && (
        <section aria-label="Mensaje de la semana" className="rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-6">
          <ReportContentView key={contentKey} content={content} />
        </section>
      )}

      {checklist}

      {showNumbers && (
        <Panel title="Así le fue a tu tienda" description="Contra la semana pasada." icon={BarChart3}>
          <WeeklyKpis kpis={kpis} sections={sections} caption={kpisCaption} />
        </Panel>
      )}


      {!showNumbers && !showMessage && !checklist && <p className="rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">Este informe todavía no tiene texto ni números.</p>}
    </div>
  );
}
