"use client";

import { cn } from "cn";
import { complianceTone, type ComplianceTone, weekdayParts } from "../lib/checklist-format";
import type { ChecklistCount, ChecklistLevel, ChecklistWeek, ChecklistWeekCell } from "../types/store-checklists.types";

const TONE_CLASS: Record<ComplianceTone, string> = {
  complete: "bg-emerald-500 text-white",
  issues: "bg-destructive text-white",
  partial: "bg-amber-400 text-amber-950",
  empty: "bg-muted text-muted-foreground",
  future: "border border-dashed border-border bg-transparent",
};

const TONE_TEXT: Record<ComplianceTone, string> = {
  complete: "completa",
  issues: 'con actividades en "No"',
  partial: "a medias",
  empty: "sin llenar",
  future: "todavía no llega",
};

export const COMPLIANCE_LEGEND: { tone: ComplianceTone; label: string; swatch: string }[] = [
  { tone: "complete", label: "Completa", swatch: "bg-emerald-500" },
  { tone: "partial", label: "A medias", swatch: "bg-amber-400" },
  { tone: "issues", label: 'Con "No"', swatch: "bg-destructive" },
  { tone: "empty", label: "Sin llenar", swatch: "bg-muted border border-border" },
];

const countFor = (cell: ChecklistWeekCell, level: ChecklistLevel): ChecklistCount => (level === "SERVICIO" ? cell.servicio : cell.administrador);

interface ComplianceGridProps {
  week: ChecklistWeek;
  level: ChecklistLevel;
  onOpenDay: (posConfigId: number, date: string) => void;
}

/**
 * Cumplimiento de una lista en la semana: una fila por tienda y una casilla
 * por día con su color y cuánto se revisó. Al tocarla se abre el detalle.
 */
export function ComplianceGrid({ week, level, onOpenDay }: ComplianceGridProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="hidden grid-cols-[minmax(9rem,13rem)_repeat(7,minmax(0,1fr))] gap-2 px-1 md:grid" aria-hidden="true">
        <span />
        {week.dates.map((date) => {
          const { weekday, day } = weekdayParts(date);
          return (
            <span key={date} className={cn("text-center text-xs capitalize", date === week.today ? "font-semibold text-foreground" : "text-muted-foreground")}>
              {weekday} {day}
            </span>
          );
        })}
      </div>

      <ul className="flex flex-col divide-y divide-border md:divide-y-0">
        {week.stores.map((store) => (
          <li key={store.posConfigId} className="grid grid-cols-7 items-center gap-1.5 py-3 md:grid-cols-[minmax(9rem,13rem)_repeat(7,minmax(0,1fr))] md:gap-2 md:py-1">
            <span className="col-span-7 truncate px-1 text-sm font-medium text-foreground md:col-span-1">{store.storeName}</span>
            {store.days.map((cell) => {
              const count = countFor(cell, level);
              const tone = complianceTone(count, cell.future);
              const { weekday, day } = weekdayParts(cell.date);
              return (
                <button
                  key={cell.date}
                  type="button"
                  disabled={cell.future}
                  onClick={() => onOpenDay(store.posConfigId, cell.date)}
                  aria-label={`${store.storeName}, ${weekday} ${day}: ${TONE_TEXT[tone]}${cell.future ? "" : `, ${count.done} hechas y ${count.no} no de ${count.total}`}. Ver detalle.`}
                  className="flex flex-col items-stretch gap-1 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default"
                >
                  <span className={cn("text-center text-[10px] capitalize md:hidden", cell.date === week.today ? "font-semibold text-foreground" : "text-muted-foreground")} aria-hidden="true">
                    {weekday.slice(0, 2)} {day}
                  </span>
                  <span
                    className={cn(
                      "flex h-8 items-center justify-center rounded-md text-xs font-semibold tabular-nums transition-opacity",
                      TONE_CLASS[tone],
                      !cell.future && "hover:opacity-80",
                      cell.date === week.today && "ring-2 ring-foreground/20 ring-offset-1 ring-offset-card",
                    )}
                    aria-hidden="true"
                  >
                    <span className="hidden sm:inline">{cell.future ? "" : `${count.done + count.no}/${count.total}`}</span>
                  </span>
                </button>
              );
            })}
          </li>
        ))}
      </ul>
    </div>
  );
}
