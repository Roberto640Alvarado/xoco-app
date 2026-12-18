import { Award } from "lucide-react";
import { formatDayMonth, formatWeekdayLong } from "@/lib/format";

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

interface DayDateCellProps {
  date: string;
  isBest?: boolean;
  isToday?: boolean;
}

/** Celda de fecha de las tablas por día: "17 de diciembre" con las marcas "Mejor día" y "Hoy · en curso" (en móvil, también el día de la semana). */
export function DayDateCell({ date, isBest = false, isToday = false }: DayDateCellProps) {
  return (
    <span className="flex flex-wrap items-center gap-1.5">
      <span className="font-medium text-foreground">{formatDayMonth(date)}</span>
      <span className="text-muted-foreground md:hidden">· {capitalize(formatWeekdayLong(date))}</span>
      {isBest && (
        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-chart-1)]/10 px-2 py-0.5 text-[11px] font-medium text-[var(--color-chart-1)] dark:text-foreground">
          <Award className="size-3" aria-hidden="true" />
          Mejor día
        </span>
      )}
      {isToday && <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">Hoy · en curso</span>}
    </span>
  );
}

export function weekdayName(date: string): string {
  return capitalize(formatWeekdayLong(date));
}
