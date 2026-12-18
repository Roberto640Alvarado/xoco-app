import type { ExportSheet } from "@/lib/export-xlsx";
import { getChecklistDay } from "../api/store-checklists.api";
import { complianceTone, formatDay, formatRange, LEVEL_LABEL, percentMarked, type ComplianceTone } from "./checklist-format";
import type { ChecklistCount, ChecklistDay, ChecklistLevel, ChecklistWeek, ChecklistWeekCell } from "../types/store-checklists.types";

const TONE_LABEL: Record<ComplianceTone, string> = {
  complete: "Completa",
  partial: "A medias",
  issues: 'Con "No"',
  empty: "Sin llenar",
  future: "Todavía no",
};

const TIME = new Intl.DateTimeFormat("es-SV", { timeZone: "America/El_Salvador", hour: "numeric", minute: "2-digit" });

const countFor = (cell: ChecklistWeekCell, level: ChecklistLevel): ChecklistCount => (level === "SERVICIO" ? cell.servicio : cell.administrador);

function countColumns(count: ChecklistCount) {
  return {
    Hechas: count.done,
    No: count.no,
    "Sin marcar": Math.max(0, count.total - count.done - count.no),
    Total: count.total,
    "% marcado": count.total ? percentMarked(count) : "",
  };
}

/** Pide la hoja de cada tienda y día ya pasado (o de hoy), de a pocas a la vez. */
async function fetchDays(week: ChecklistWeek): Promise<ChecklistDay[]> {
  const jobs = week.stores.flatMap((store) =>
    store.days.filter((cell) => !cell.future).map((cell) => () => getChecklistDay({ posConfigId: store.posConfigId, date: cell.date })),
  );
  const results: ChecklistDay[] = [];
  const BATCH = 6;
  for (let index = 0; index < jobs.length; index += BATCH) {
    results.push(...(await Promise.all(jobs.slice(index, index + BATCH).map((job) => job()))));
  }
  return results;
}

/**
 * Excel de una semana de una lista (Servicio o Administrador): resumen por
 * tienda, cada día de cada tienda (como la cuadrícula) y el detalle de cada
 * actividad con quién la marcó, a qué hora y su nota.
 */
export async function buildChecklistWeekSheets(week: ChecklistWeek, level: ChecklistLevel): Promise<ExportSheet[]> {
  const label = LEVEL_LABEL[level];
  const pastCells = (cells: ChecklistWeekCell[]) => cells.filter((cell) => !cell.future);

  const byStore = week.stores.map((store) => {
    const total = pastCells(store.days).reduce<ChecklistCount>(
      (sum, cell) => {
        const count = countFor(cell, level);
        return { done: sum.done + count.done, no: sum.no + count.no, total: sum.total + count.total };
      },
      { done: 0, no: 0, total: 0 },
    );
    const complete = pastCells(store.days).filter((cell) => complianceTone(countFor(cell, level), false) === "complete").length;
    return { Tienda: store.storeName, "Días completos": complete, "Días con lista": pastCells(store.days).length, ...countColumns(total) };
  });

  const byDay = week.stores.flatMap((store) =>
    store.days.map((cell) => {
      const count = countFor(cell, level);
      return {
        Tienda: store.storeName,
        Fecha: cell.date,
        Día: formatDay(cell.date),
        Estado: TONE_LABEL[complianceTone(count, cell.future)],
        ...(cell.future ? { Hechas: "", No: "", "Sin marcar": "", Total: count.total, "% marcado": "" } : countColumns(count)),
      };
    }),
  );

  const days = await fetchDays(week);
  const detail = days.flatMap((day) =>
    day.levels
      .filter((dayLevel) => dayLevel.level === level)
      .flatMap((dayLevel) =>
        dayLevel.blocks.flatMap((block) =>
          block.items.map((item) => ({
            Tienda: day.storeName,
            Fecha: day.date,
            Día: formatDay(day.date),
            Bloque: block.label,
            Horario: formatRange(block.startTime, block.endTime) ?? "",
            Actividad: item.title,
            Estado: item.mark ? (item.mark.status === "HECHO" ? "Hecho" : "No") : "Sin marcar",
            Nota: item.mark?.note ?? "",
            "Marcó": item.mark ? (item.mark.byName ?? item.mark.byEmail.split("@")[0]) : "",
            Hora: item.mark ? TIME.format(new Date(item.mark.at)) : "",
          })),
        ),
      ),
  );

  return [
    {
      name: "Resumen",
      rows: [
        { Dato: "Lista", Valor: label },
        { Dato: "Semana", Valor: `${formatDay(week.weekStart)} – ${formatDay(week.weekEnd)}` },
        { Dato: "Tiendas", Valor: week.stores.length },
        { Dato: "Nota", Valor: "Los días que todavía no llegan no cuentan en los totales." },
      ],
    },
    { name: "Por tienda", rows: byStore },
    { name: "Por día", rows: byDay },
    { name: "Detalle", rows: detail },
  ];
}
