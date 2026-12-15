"use client";

import { CheckCircle2 } from "lucide-react";
import type { ChecklistDay, ChecklistLevel, ChecklistStatus } from "../types/store-checklists.types";
import { ChecklistBlockCard } from "./checklist-block-card";
import { NextBlockNotice } from "./next-block-notice";

interface ChecklistDayContentProps {
  day: ChecklistDay;
  level: ChecklistLevel;
  /** Solo la tienda, hoy. Sin esto, todo es de solo lectura. */
  onMark?: (blockKey: string, itemId: string, status: ChecklistStatus | null, note?: string) => void;
  savingKey?: string | null;
  /** Bloque a resaltar (al llegar desde la campana). */
  highlightBlock?: string | null;
  onGoToBlock?: (blockKey: string) => void;
  /** Tiempos estimados: los ve Admin/Finanzas, no la tienda. */
  showTimes?: boolean;
}

/** Los bloques de una lista en un día: el aviso del bloque que toca y cada bloque con sus actividades. */
export function ChecklistDayContent({ day, level, onMark, savingKey, highlightBlock, onGoToBlock, showTimes = true }: ChecklistDayContentProps) {
  const current = day.levels.find((candidate) => candidate.level === level);
  if (!current || current.blocks.length === 0) {
    return <p className="rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">Esta lista todavía no tiene actividades.</p>;
  }
  const allDone = current.total > 0 && current.done + current.no === current.total;

  return (
    <div className="flex flex-col gap-4">
      {day.isToday && onGoToBlock && <NextBlockNotice blocks={current.blocks} onGo={onGoToBlock} />}

      {allDone && (
        <p className="flex items-center gap-2 rounded-xl bg-emerald-500/10 px-3 py-2.5 text-sm font-medium text-emerald-800 dark:text-emerald-200" role="status">
          <CheckCircle2 className="size-4" aria-hidden="true" />
          {current.no > 0 ? `Lista terminada, con ${current.no} "No".` : "¡Lista completa!"}
        </p>
      )}

      {current.blocks.map((block) => (
        <ChecklistBlockCard key={block.key} block={block} onMark={onMark} savingKey={savingKey} highlight={highlightBlock === block.key} showTimes={showTimes} />
      ))}
    </div>
  );
}
