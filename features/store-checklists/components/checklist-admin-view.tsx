"use client";

import { parseAsInteger, parseAsString, parseAsStringLiteral, useQueryStates } from "nuqs";
import { AlertTriangle, CalendarCheck, ConciergeBell, UserCog } from "lucide-react";
import { cn } from "cn";
import { MonthNavigator } from "@/components/filters/month-navigator";
import { ExportExcelButton } from "@/components/ui/export-excel-button";
import { Skeleton } from "@/components/ui/skeleton";
import { NoticeCard } from "@/design-system/components/notice-card";
import { SectionCard } from "@/design-system/components/section-card";
import { SegmentedControl } from "@/design-system/components/segmented-control";
import { useChecklistWeek } from "../hooks/use-checklist-week";
import { LEVEL_LABEL, shiftDate, weekdayParts } from "../lib/checklist-format";
import { buildChecklistWeekSheets } from "../lib/checklist-export";
import type { ChecklistLevel, ChecklistWeek } from "../types/store-checklists.types";
import { ChecklistDayDialog } from "./checklist-day-dialog";
import { ChecklistTemplatesEditor } from "./checklist-templates-editor";
import { COMPLIANCE_LEGEND, ComplianceGrid } from "./compliance-grid";
import { ChecklistWeekKpis } from "./checklist-week-kpis";

const VIEWS = ["cumplimiento", "plantilla"] as const;

const DESCRIPTION: Record<ChecklistLevel, string> = {
  SERVICIO: "Apertura y cierre de cada tienda.",
  ADMINISTRADOR: "Los chequeos por horario del administrador de cada tienda.",
};

function weekLabel(week: ChecklistWeek): string {
  const month = (date: string) => new Intl.DateTimeFormat("es-SV", { month: "short" }).format(new Date(`${date}T12:00:00`)).replace(".", "");
  return `${weekdayParts(week.weekStart).day} ${month(week.weekStart)} – ${weekdayParts(week.weekEnd).day} ${month(week.weekEnd)}`;
}

/**
 * Una lista (Servicio o Administrador) para Super admin y Finanzas: cómo la
 * llenó cada tienda en la semana (con el detalle de cada día) y su plantilla.
 */
export function ChecklistAdminView({ level }: { level: ChecklistLevel }) {
  const [{ vista, semana, tienda, fecha }, setParams] = useQueryStates({
    vista: parseAsStringLiteral(VIEWS).withDefault("cumplimiento"),
    semana: parseAsString,
    tienda: parseAsInteger,
    fecha: parseAsString,
  });
  const week = useChecklistWeek(semana);
  const data = week.data;
  const today = data?.today ?? new Date().toISOString().slice(0, 10);

  return (
    <div className="flex flex-col gap-6">
      <SectionCard icon={level === "SERVICIO" ? ConciergeBell : UserCog} title={`Lista de ${LEVEL_LABEL[level]}`} description={DESCRIPTION[level]}>
        <SegmentedControl
          ariaLabel="Vista"
          value={vista}
          onChange={(value) => setParams({ vista: value })}
          options={[
            { value: "cumplimiento", label: "Cumplimiento" },
            { value: "plantilla", label: "Plantilla" },
          ]}
        />
        {vista === "cumplimiento" && (
          <ExportExcelButton
            size="default"
            filename={`lista-${level === "SERVICIO" ? "servicio" : "administrador"}-${data?.weekStart ?? "semana"}`}
            disabled={!data || data.stores.length === 0}
            sheets={() => (data ? buildChecklistWeekSheets(data, level) : [])}
          />
        )}
      </SectionCard>

      {vista === "plantilla" ? (
        <ChecklistTemplatesEditor level={level} />
      ) : (
        <>
        <ChecklistWeekKpis week={data} level={level} isLoading={week.isLoading} isError={week.isError} />
        <section className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
                <CalendarCheck className="size-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 className="text-base font-semibold text-foreground">Semana por tienda</h2>
                <p className="mt-0.5 text-sm text-muted-foreground">Toca un día para ver qué se hizo y las notas.</p>
              </div>
            </div>
            {data ? (
              <MonthNavigator
                label={weekLabel(data)}
                capitalizeLabel={false}
                onPrevious={() => setParams({ semana: shiftDate(data.weekStart, -7) })}
                onNext={() => setParams({ semana: shiftDate(data.weekStart, 7) })}
                nextDisabled={data.weekEnd >= data.today}
                previousLabel="Semana anterior"
                nextLabel="Semana siguiente"
              />
            ) : null}
          </div>
          <div className="flex flex-col gap-4 border-t border-border pt-4">
            {week.isLoading && <Skeleton className="h-48 rounded-xl" />}
            {week.isError && <NoticeCard tone="warning" icon={AlertTriangle} title="No se pudo cargar la semana" description={(week.error as { message?: string }).message ?? "Intenta de nuevo."} />}
            {data &&
              (data.stores.length ? (
                <ComplianceGrid week={data} level={level} onOpenDay={(posConfigId, date) => setParams({ tienda: posConfigId, fecha: date })} />
              ) : (
                <p className="text-sm text-muted-foreground">No hay tiendas activas.</p>
              ))}
            <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground" aria-label="Colores">
              {COMPLIANCE_LEGEND.map((item) => (
                <li key={item.tone} className="flex items-center gap-1.5">
                  <span className={cn("size-2.5 rounded-sm", item.swatch)} aria-hidden="true" />
                  {item.label}
                </li>
              ))}
            </ul>
          </div>
        </section>
        </>
      )}

      <ChecklistDayDialog
        level={level}
        posConfigId={tienda}
        date={tienda ? (fecha ?? today) : null}
        today={today}
        storeName={data?.stores.find((store) => store.posConfigId === tienda)?.storeName}
        onDateChange={(date) => setParams({ fecha: date })}
        onClose={() => setParams({ tienda: null, fecha: null })}
      />
    </div>
  );
}
