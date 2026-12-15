"use client";

import { AlertTriangle, CalendarDays, CheckCircle2, CircleDashed, Clock, MessageSquareWarning, XCircle, type LucideIcon } from "lucide-react";
import { cn } from "cn";
import { MonthNavigator } from "@/components/filters/month-navigator";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { InfoBadge } from "@/design-system/components/info-badge";
import { NoticeCard } from "@/design-system/components/notice-card";
import { useChecklistDay } from "../hooks/use-checklist-day";
import { formatDay, formatRange, LEVEL_LABEL, shiftDate, weekdayParts } from "../lib/checklist-format";
import type { ChecklistDayBlock, ChecklistLevel } from "../types/store-checklists.types";
import { ChecklistBlockCard } from "./checklist-block-card";

const TIME = new Intl.DateTimeFormat("es-SV", { hour: "numeric", minute: "2-digit" });

interface ChecklistDayDialogProps {
  level: ChecklistLevel;
  posConfigId: number | null;
  date: string | null;
  today: string;
  storeName?: string;
  onDateChange: (date: string) => void;
  onClose: () => void;
}

function Stat({ icon: Icon, label, value, tone }: { icon: LucideIcon; label: string; value: string; tone: "success" | "danger" | "neutral" }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5 rounded-xl border border-border bg-card px-2.5 py-2 sm:flex-row sm:items-center sm:gap-3 sm:px-3 sm:py-2.5">
      <span
        className={cn(
          "hidden size-9 shrink-0 items-center justify-center rounded-lg sm:flex",
          tone === "success" && "bg-emerald-500/10 text-emerald-600 dark:text-emerald-300",
          tone === "danger" && "bg-destructive/10 text-destructive",
          tone === "neutral" && "bg-muted text-muted-foreground",
        )}
      >
        <Icon className="size-4.5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className={cn("text-lg font-semibold leading-none tabular-nums sm:text-xl", tone === "danger" ? "text-destructive" : "text-foreground")}>{value}</p>
        <p className="mt-1 truncate text-[11px] text-muted-foreground sm:text-xs">{label}</p>
      </div>
    </div>
  );
}

/** Baja al bloque moviendo solo el cuerpo del modal (scrollIntoView movería también el modal). */
function goTo(blockKey: string) {
  const target = document.getElementById(`detalle-${blockKey}`);
  const body = target?.closest<HTMLElement>("[data-day-body]");
  if (!target || !body) return;
  const top = target.getBoundingClientRect().top - body.getBoundingClientRect().top + body.scrollTop - 16;
  body.scrollTo({ top, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}

/** Índice de bloques (columna izquierda en escritorio, pastillas en celular). */
function BlockIndex({ blocks }: { blocks: ChecklistDayBlock[] }) {
  return (
    <nav aria-label="Bloques de la lista" className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
      {blocks.map((block) => {
        const marked = block.done + block.no;
        const pct = (value: number) => (block.total ? (value / block.total) * 100 : 0);
        return (
          <button
            key={block.key}
            type="button"
            onClick={() => goTo(block.key)}
            className="flex min-w-44 shrink-0 flex-col gap-2 rounded-xl border border-border bg-card p-3 text-left transition-colors hover:border-foreground/20 hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:min-w-0"
          >
            <span className="flex items-center justify-between gap-2">
              <span className="truncate text-sm font-semibold text-foreground">{block.label}</span>
              <span className="text-xs font-semibold tabular-nums text-muted-foreground">
                {marked}/{block.total}
              </span>
            </span>
            {formatRange(block.startTime, block.endTime) && (
              <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                <Clock className="size-3" aria-hidden="true" />
                {formatRange(block.startTime, block.endTime)}
              </span>
            )}
            <span className="flex h-1.5 w-full overflow-hidden rounded-full bg-muted" aria-hidden="true">
              <span className="h-full bg-emerald-500" style={{ width: `${pct(block.done)}%` }} />
              <span className="h-full bg-destructive" style={{ width: `${pct(block.no)}%` }} />
            </span>
          </button>
        );
      })}
    </nav>
  );
}

/**
 * Detalle de una lista en un día de una tienda (Admin/Finanzas), en un modal
 * grande: resumen (hechas, no, pendientes, avance), lo que no se pudo con su
 * nota, y cada bloque con quién marcó y a qué hora. Solo lectura.
 */
export function ChecklistDayDialog({ level, posConfigId, date, today, storeName, onDateChange, onClose }: ChecklistDayDialogProps) {
  const open = posConfigId !== null && date !== null;
  const day = useChecklistDay({ posConfigId, date }, open);
  const current = day.data?.levels.find((candidate) => candidate.level === level);
  const pending = current ? current.total - current.done - current.no : 0;
  const percent = current?.total ? Math.round(((current.done + current.no) / current.total) * 100) : 0;
  const noItems = current
    ? current.blocks.flatMap((block) => block.items.filter((item) => item.mark?.status === "NO").map((item) => ({ block, item })))
    : [];

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="flex h-[100dvh] max-h-[100dvh] w-full max-w-full flex-col gap-0 overflow-hidden rounded-none p-0 sm:h-[90vh] sm:max-h-[90vh] sm:max-w-[min(72rem,calc(100%-2rem))] sm:rounded-2xl">
        {/* Encabezado */}
        <header className="flex flex-col gap-3 border-b border-border bg-gradient-to-br from-card to-muted/40 px-4 pb-4 pt-4 sm:gap-4 sm:px-7 sm:pb-5 sm:pt-6">
          <div className="flex flex-col gap-3 pr-10 md:flex-row md:items-end md:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <DialogTitle className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">{day.data?.storeName ?? storeName ?? "Tienda"}</DialogTitle>
                <InfoBadge tone="neutral">{LEVEL_LABEL[level]}</InfoBadge>
                {day.data?.isToday && (
                  <InfoBadge tone="info" dot>
                    Hoy
                  </InfoBadge>
                )}
              </div>
              <DialogDescription className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground first-letter:uppercase">
                <CalendarDays className="size-4" aria-hidden="true" />
                <span className="first-letter:uppercase">{date ? formatDay(date) : ""}</span>
              </DialogDescription>
            </div>
            {date && (
              <MonthNavigator
                label={date === today ? "Hoy" : `${weekdayParts(date).weekday} ${weekdayParts(date).day}`}
                onPrevious={() => onDateChange(shiftDate(date, -1))}
                onNext={() => onDateChange(shiftDate(date, 1))}
                nextDisabled={date >= today}
                previousLabel="Día anterior"
                nextLabel="Día siguiente"
                className="self-start md:self-auto"
              />
            )}
          </div>

          {current ? (
            <div className="grid grid-cols-4 gap-2">
              <Stat icon={CheckCircle2} label="hechas" value={String(current.done)} tone="success" />
              <Stat icon={XCircle} label="en «No»" value={String(current.no)} tone={current.no > 0 ? "danger" : "neutral"} />
              <Stat icon={CircleDashed} label="sin revisar" value={String(pending)} tone="neutral" />
              <div className="flex min-w-0 flex-col justify-center gap-1.5 rounded-xl border border-border bg-card px-2.5 py-2 sm:gap-2 sm:px-3 sm:py-2.5">
                <p className="flex flex-col-reverse text-[11px] text-muted-foreground sm:flex-row sm:items-baseline sm:justify-between sm:text-xs">
                  avance
                  <span className="text-lg font-semibold leading-none tabular-nums text-foreground sm:text-xl">{percent}%</span>
                </p>
                <span className="flex h-2 w-full overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} aria-label="Avance de la lista">
                  <span className="h-full bg-emerald-500" style={{ width: `${current.total ? (current.done / current.total) * 100 : 0}%` }} />
                  <span className="h-full bg-destructive" style={{ width: `${current.total ? (current.no / current.total) * 100 : 0}%` }} />
                </span>
              </div>
            </div>
          ) : (
            day.isLoading && (
              <div className="grid grid-cols-4 gap-2">
                {[0, 1, 2, 3].map((index) => (
                  <Skeleton key={index} className="h-[58px] rounded-xl" />
                ))}
              </div>
            )
          )}
        </header>

        {/* Cuerpo */}
        <div data-day-body className="min-h-0 flex-1 overflow-y-auto">
          {day.isError && (
            <div className="p-5 sm:p-7">
              <NoticeCard tone="warning" icon={AlertTriangle} title="No se pudo cargar el día" description={(day.error as { message?: string }).message ?? "Intenta de nuevo."} />
            </div>
          )}
          {day.isLoading && (
            <div className="flex flex-col gap-3 p-5 sm:p-7">
              <Skeleton className="h-24 rounded-2xl" />
              <Skeleton className="h-64 rounded-2xl" />
            </div>
          )}

          {current && (
            <div className="grid gap-5 p-4 sm:p-7 lg:grid-cols-[17rem_minmax(0,1fr)] lg:items-start">
              <aside className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-0">
                <BlockIndex blocks={current.blocks} />

                {noItems.length > 0 && (
                  <section aria-labelledby="no-se-pudo" className="hidden rounded-xl border border-destructive/20 bg-destructive/[0.04] p-3 lg:block">
                    <h3 id="no-se-pudo" className="flex items-center gap-1.5 text-sm font-semibold text-destructive">
                      <MessageSquareWarning className="size-4" aria-hidden="true" />
                      Lo que no se pudo
                    </h3>
                    <ul className="mt-2 flex flex-col gap-2.5">
                      {noItems.map(({ block, item }) => (
                        <li key={`${block.key}-${item.id}`} className="text-xs">
                          <button type="button" onClick={() => goTo(block.key)} className="text-left font-medium text-foreground hover:underline">
                            {item.title}
                          </button>
                          {item.mark?.note && <p className="mt-0.5 text-muted-foreground">{item.mark.note}</p>}
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
              </aside>

              <div className="flex min-w-0 flex-col gap-4">
                {noItems.length > 0 && (
                  <section aria-label="Lo que no se pudo" className="rounded-xl border border-destructive/20 bg-destructive/[0.04] p-3 lg:hidden">
                    <p className="flex items-center gap-1.5 text-sm font-semibold text-destructive">
                      <MessageSquareWarning className="size-4" aria-hidden="true" />
                      {noItems.length} {noItems.length === 1 ? "actividad no se pudo" : "actividades no se pudieron"}
                    </p>
                    <ul className="mt-2 flex flex-col gap-2">
                      {noItems.map(({ block, item }) => (
                        <li key={`${block.key}-${item.id}`} className="text-xs">
                          <span className="font-medium text-foreground">{item.title}</span>
                          {item.mark && <span className="text-muted-foreground"> · {TIME.format(new Date(item.mark.at))}</span>}
                          {item.mark?.note && <p className="mt-0.5 text-muted-foreground">{item.mark.note}</p>}
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
                {current.blocks.length === 0 ? (
                  <p className="rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">Esta lista no tiene actividades.</p>
                ) : (
                  current.blocks.map((block) => (
                    <div key={block.key} id={`detalle-${block.key}`} className="scroll-mt-4">
                      <ChecklistBlockCard block={{ ...block, phase: day.data?.isToday ? block.phase : "sin-horario" }} />
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
