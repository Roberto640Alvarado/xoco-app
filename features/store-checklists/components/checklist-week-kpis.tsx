"use client";

import { CircleCheckBig, CircleSlash, ClipboardCheck, ClipboardX } from "lucide-react";
import { KpiCard } from "@/design-system/components/kpi-card";
import { formatInteger, formatPercent } from "@/lib/format";
import { levelCount } from "../lib/checklist-format";
import type { ChecklistLevel, ChecklistWeek } from "../types/store-checklists.types";

interface ChecklistWeekKpisProps {
  week: ChecklistWeek | undefined;
  level: ChecklistLevel;
  isLoading: boolean;
  isError: boolean;
}

/** Cifras de la semana de una lista, de todas las tiendas (sin contar los días que no han llegado). */
export function ChecklistWeekKpis({ week, level, isLoading, isError }: ChecklistWeekKpisProps) {
  const days = (week?.stores ?? []).flatMap((store) => store.days.filter((day) => !day.future));
  const countOf = (day: (typeof days)[number]) => levelCount(day, level);
  const cells = days.map(countOf);
  // Hoy todavía se está llenando: no cuenta como "sin llenar".
  const pastCells = days.filter((day) => day.date !== week?.today).map(countOf);
  const done = cells.reduce((sum, c) => sum + c.done, 0);
  const no = cells.reduce((sum, c) => sum + c.no, 0);
  const total = cells.reduce((sum, c) => sum + c.total, 0);
  const complete = cells.filter((c) => c.total > 0 && c.done === c.total).length;
  const empty = pastCells.filter((c) => c.total > 0 && c.done + c.no === 0).length;
  const lists = cells.filter((c) => c.total > 0).length;
  const state = { isLoading, isError };

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      <KpiCard
        label="Cumplimiento de la semana"
        icon={ClipboardCheck}
        value={total > 0 ? formatPercent(done / total) : "—"}
        footnote={`${formatInteger(done)} de ${formatInteger(total)} actividades hechas`}
        tone={total > 0 && done === total ? "up" : "muted"}
        {...state}
      />
      <KpiCard
        label="Listas completas"
        icon={CircleCheckBig}
        value={lists > 0 ? `${complete} de ${lists}` : "—"}
        footnote="Días por tienda con todo hecho"
        {...state}
      />
      <KpiCard
        label={'Marcadas en "No"'}
        icon={CircleSlash}
        value={formatInteger(no)}
        footnote={no > 0 ? "Toca el día para ver las notas" : "Ninguna en la semana"}
        tone={no > 0 ? "down" : "up"}
        {...state}
      />
      <KpiCard
        label="Sin llenar"
        icon={ClipboardX}
        value={formatInteger(empty)}
        footnote={empty > 0 ? "Días pasados sin ninguna marca" : "Todas las tiendas llenaron su lista"}
        tone={empty > 0 ? "down" : "up"}
        {...state}
      />
    </div>
  );
}
