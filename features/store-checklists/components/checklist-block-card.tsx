"use client";

import { CheckCircle2, Clock } from "lucide-react";
import { cn } from "cn";
import { InfoBadge } from "@/design-system/components/info-badge";
import { formatMinutes, formatRange, PHASE_LABEL } from "../lib/checklist-format";
import type { ChecklistDayBlock, ChecklistStatus } from "../types/store-checklists.types";
import { ChecklistItemRow } from "./checklist-item-row";

interface ChecklistBlockCardProps {
  block: ChecklistDayBlock;
  onMark?: (blockKey: string, itemId: string, status: ChecklistStatus | null, note?: string) => void;
  /** Actividad que se está guardando (`${blockKey}:${itemId}`). */
  savingKey?: string | null;
  highlight?: boolean;
  /** Muestra el tiempo estimado del bloque y de cada actividad (Admin/Finanzas; la tienda no lo ve). */
  showTimes?: boolean;
}

/**
 * Un bloque de la lista (Apertura, Cierre, o un horario del administrador):
 * nombre, horario, en qué va ("Ahora", "Próximo"), avance y sus actividades.
 */
export function ChecklistBlockCard({ block, onMark, savingKey, highlight, showTimes = true }: ChecklistBlockCardProps) {
  const marked = block.done + block.no;
  const complete = block.total > 0 && marked === block.total;
  const range = formatRange(block.startTime, block.endTime);
  const phase = PHASE_LABEL[block.phase];
  const percent = block.total ? Math.round((marked / block.total) * 100) : 0;

  return (
    <section
      id={`bloque-${block.key}`}
      aria-labelledby={`bloque-${block.key}-titulo`}
      className={cn(
        "scroll-mt-24 rounded-2xl border bg-card p-4 shadow-xs transition-[border-color,box-shadow] duration-700 sm:p-5",
        block.phase === "en-curso" && !complete ? "border-primary/40" : "border-border",
        highlight && "border-primary shadow-[0_0_0_4px] shadow-primary/20",
      )}
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 id={`bloque-${block.key}-titulo`} className="text-base font-semibold text-foreground">
              {block.label}
            </h3>
            {phase && !complete && (
              <InfoBadge tone={block.phase === "en-curso" ? "info" : "neutral"} dot={block.phase === "en-curso"}>
                {phase}
              </InfoBadge>
            )}
            {complete && (
              <InfoBadge tone={block.no > 0 ? "warning" : "success"} icon={CheckCircle2}>
                {block.no > 0 ? `Listo con ${block.no} "No"` : "Completo"}
              </InfoBadge>
            )}
          </div>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
            {range && (
              <span className="inline-flex items-center gap-1">
                <Clock className="size-3.5" aria-hidden="true" />
                {range}
              </span>
            )}
            {showTimes && block.minutes > 0 && <span>≈ {formatMinutes(block.minutes)}</span>}
          </p>
        </div>
        <div className="flex w-full flex-col gap-1.5 sm:w-40 sm:items-end">
          <span className="text-sm font-semibold tabular-nums text-foreground">
            {marked} de {block.total}
            {block.no > 0 && <span className="ml-1.5 font-normal text-destructive">· {block.no} no</span>}
          </span>
          <span
            className="flex h-2 w-full overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            aria-label={`Avance de ${block.label}`}
          >
            <span className="h-full bg-emerald-500 transition-[width] duration-500" style={{ width: `${block.total ? (block.done / block.total) * 100 : 0}%` }} />
            <span className="h-full bg-destructive transition-[width] duration-500" style={{ width: `${block.total ? (block.no / block.total) * 100 : 0}%` }} />
          </span>
        </div>
      </header>

      <ol className="mt-4 flex flex-col gap-2">
        {block.items.map((item, index) => (
          <ChecklistItemRow
            key={item.id}
            item={item}
            index={index}
            saving={savingKey === `${block.key}:${item.id}`}
            showMinutes={showTimes}
            onMark={onMark ? (status, note) => onMark(block.key, item.id, status, note) : undefined}
          />
        ))}
      </ol>
    </section>
  );
}
