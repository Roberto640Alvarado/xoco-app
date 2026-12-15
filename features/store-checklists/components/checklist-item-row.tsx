"use client";

import { useState } from "react";
import { Check, Loader2, MessageSquareWarning, Timer, Undo2, X } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { ChecklistDayItem, ChecklistStatus } from "../types/store-checklists.types";

const NOTE_MAX = 300;
const TIME = new Intl.DateTimeFormat("es-SV", { hour: "numeric", minute: "2-digit" });

interface ChecklistItemRowProps {
  item: ChecklistDayItem;
  index: number;
  /** Sin esto la fila es de solo lectura (Admin/Finanzas o días pasados). */
  onMark?: (status: ChecklistStatus | null, note?: string) => void;
  saving?: boolean;
  /** Muestra los minutos estimados (Admin/Finanzas; la tienda no los ve). */
  showMinutes?: boolean;
}

/**
 * Una actividad de la lista: "Hecho" o "No" con botones grandes (pensado para
 * celular). "No" pide una nota corta antes de guardarse. Ya marcada, muestra
 * quién y a qué hora, y se puede cambiar.
 */
export function ChecklistItemRow({ item, index, onMark, saving, showMinutes = true }: ChecklistItemRowProps) {
  const [writingNote, setWritingNote] = useState(false);
  const [note, setNote] = useState("");
  const status = item.mark?.status ?? null;
  const editable = Boolean(onMark);
  const who = item.mark ? item.mark.byName || item.mark.byEmail : null;

  function saveNo() {
    if (!note.trim()) return;
    onMark?.("NO", note.trim());
    setWritingNote(false);
    setNote("");
  }

  return (
    <li
      className={cn(
        "rounded-xl border p-3 transition-colors sm:p-3.5",
        status === "HECHO" && "border-emerald-500/25 bg-emerald-500/[0.05]",
        status === "NO" && "border-destructive/25 bg-destructive/[0.04]",
        !status && "border-border bg-background",
      )}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className={cn("flex min-w-0 flex-1 gap-3", showMinutes || item.mark ? "items-start" : "items-center")}>
          <span
            aria-hidden="true"
            className={cn(
              "flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold tabular-nums",
              (showMinutes || item.mark) && "mt-0.5",
              status === "HECHO" && "bg-emerald-500 text-white",
              status === "NO" && "bg-destructive text-white",
              !status && "bg-muted text-muted-foreground",
            )}
          >
            {status === "HECHO" ? <Check className="size-3.5" strokeWidth={3} /> : status === "NO" ? <X className="size-3.5" strokeWidth={3} /> : index + 1}
          </span>
          <div className="min-w-0 flex-1">
            <p className={cn("text-[15px] leading-snug", status ? "text-muted-foreground" : "font-medium text-foreground")}>
              <span className="sr-only">{status === "HECHO" ? "Hecho: " : status === "NO" ? "No se hizo: " : "Pendiente: "}</span>
              {item.title}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
              {showMinutes && item.minutes ? (
                <span className="inline-flex items-center gap-1">
                  <Timer className="size-3.5" aria-hidden="true" />
                  {item.minutes} min
                </span>
              ) : null}
              {item.mark && (
                <span className={cn(status === "HECHO" ? "text-emerald-700 dark:text-emerald-300" : "text-destructive")}>
                  {status === "HECHO" ? "Hecho" : "No se pudo"} · {TIME.format(new Date(item.mark.at))}
                  {who ? ` · ${who}` : ""}
                </span>
              )}
            </div>
            {status === "NO" && item.mark?.note && (
              <p className="mt-2 flex items-start gap-1.5 rounded-lg bg-destructive/[0.06] px-2.5 py-2 text-sm text-foreground">
                <MessageSquareWarning className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
                {item.mark.note}
              </p>
            )}
          </div>
        </div>

        {editable && !writingNote && (
          <div className="flex shrink-0 gap-2 pl-9 sm:pl-0">
            {status ? (
              <Button type="button" variant="ghost" size="sm" onClick={() => onMark?.(null)} disabled={saving} className="text-muted-foreground">
                {saving ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Undo2 className="size-4" aria-hidden="true" />}
                Cambiar
              </Button>
            ) : (
              <>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onMark?.("HECHO")}
                  disabled={saving}
                  aria-label={`Hecho: ${item.title}`}
                  className="h-10 flex-1 border-emerald-500/40 text-emerald-700 hover:bg-emerald-500/10 hover:text-emerald-800 sm:flex-none dark:text-emerald-300"
                >
                  {saving ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Check className="size-4" strokeWidth={2.5} aria-hidden="true" />}
                  Hecho
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setWritingNote(true)}
                  disabled={saving}
                  aria-label={`No se pudo: ${item.title}`}
                  className="h-10 flex-1 text-muted-foreground hover:border-destructive/40 hover:bg-destructive/5 hover:text-destructive sm:flex-none"
                >
                  <X className="size-4" strokeWidth={2.5} aria-hidden="true" />
                  No
                </Button>
              </>
            )}
          </div>
        )}
      </div>

      {writingNote && (
        <div className="mt-3 flex flex-col gap-2 pl-9">
          <label htmlFor={`nota-${item.id}`} className="text-sm font-medium text-foreground">
            ¿Por qué no se pudo?
          </label>
          <Textarea
            id={`nota-${item.id}`}
            autoFocus
            value={note}
            maxLength={NOTE_MAX}
            rows={2}
            placeholder="Ej. el aire no enfría, ya se reportó a mantenimiento."
            onChange={(event) => setNote(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) saveNo();
            }}
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] text-muted-foreground">Los administradores verán esta nota.</span>
            <div className="flex gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setWritingNote(false)}>
                Cancelar
              </Button>
              <Button type="button" variant="destructive" size="sm" onClick={saveNo} disabled={!note.trim()}>
                Guardar «No»
              </Button>
            </div>
          </div>
        </div>
      )}
    </li>
  );
}
