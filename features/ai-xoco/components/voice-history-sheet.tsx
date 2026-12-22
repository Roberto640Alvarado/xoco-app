"use client";

import { History, Loader2, Search, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useDeleteVoiceCall, useVoiceCalls } from "../hooks/use-voice-calls";
import type { VoiceCallSummary } from "../types/ai-voice.types";

function duration(ms: number): string {
  const seconds = Math.round(ms / 1000);
  return seconds < 60 ? `${seconds} s` : `${Math.floor(seconds / 60)} min ${seconds % 60} s`;
}

interface VoiceHistorySheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedId: string | null;
  onSelect: (id: string) => void;
  /** Si se borra la que estás viendo. */
  onDeleted: (id: string) => void;
}

/** Tus llamadas con Xoco (privadas: la API solo devuelve las tuyas), con búsqueda y borrar con confirmación. */
export function VoiceHistorySheet({ open, onOpenChange, selectedId, onSelect, onDeleted }: VoiceHistorySheetProps) {
  const [search, setSearch] = useState("");
  const debounced = useDebouncedValue(search.trim(), 300);
  const calls = useVoiceCalls(debounced);
  const remove = useDeleteVoiceCall();
  const [toDelete, setToDelete] = useState<VoiceCallSummary | null>(null);
  const items = calls.data?.items ?? [];

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
          <SheetHeader className="gap-1 border-b border-border px-5 pb-4 pt-6">
            <SheetTitle className="flex items-center gap-2 text-lg font-semibold">
              <History className="size-5" aria-hidden="true" />
              Tus llamadas
            </SheetTitle>
            <SheetDescription>Solo tú puedes ver tus llamadas con Xoco.</SheetDescription>
            <div className="relative mt-3">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar en lo que se dijo…" aria-label="Buscar llamadas" className="pl-9" />
            </div>
          </SheetHeader>
          <div className="min-h-0 flex-1 overflow-y-auto p-3">
            {calls.isLoading ? (
              <div className="flex justify-center py-10">
                <Loader2 className="size-5 animate-spin text-muted-foreground" aria-label="Cargando" />
              </div>
            ) : items.length === 0 ? (
              <p className="px-4 py-10 text-center text-sm text-muted-foreground">{debounced ? "Ninguna llamada coincide con la búsqueda." : "Todavía no tienes llamadas guardadas."}</p>
            ) : (
              <ul className="flex flex-col gap-1">
                {items.map((call) => (
                  <li key={call.id} className="group relative">
                    <button
                      type="button"
                      onClick={() => {
                        onSelect(call.id);
                        onOpenChange(false);
                      }}
                      className={cn(
                        "flex w-full flex-col gap-0.5 rounded-xl px-3 py-2.5 pr-12 text-left transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none",
                        call.id === selectedId && "bg-muted",
                      )}
                    >
                      <span className="truncate text-sm font-medium text-foreground">{call.title}</span>
                      <span className="text-xs text-muted-foreground">
                        {formatDateTime(call.createdAt)} · {duration(call.durationMs)}
                        {call.status === "EN_CURSO" && " · sin terminar"}
                      </span>
                    </button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => setToDelete(call)}
                      aria-label={`Borrar la llamada “${call.title}”`}
                      className="absolute right-2 top-1/2 size-8 -translate-y-1/2 text-muted-foreground opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100 focus-visible:opacity-100"
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </SheetContent>
      </Sheet>

      <ConfirmDialog
        open={toDelete !== null}
        onOpenChange={(next) => !next && setToDelete(null)}
        title="¿Borrar esta llamada?"
        description={`Se borra “${toDelete?.title ?? ""}” con su transcripción y lo que Xoco dejó en pantalla. No se puede deshacer.`}
        confirmLabel="Borrar"
        variant="destructive"
        isLoading={remove.isPending}
        errorMessage={remove.error ? (remove.error as { message?: string }).message ?? "No se pudo borrar." : null}
        onConfirm={() => {
          if (!toDelete) return;
          const id = toDelete.id;
          remove.mutate(id, {
            onSuccess: () => {
              setToDelete(null);
              onDeleted(id);
            },
          });
        }}
      />
    </>
  );
}
