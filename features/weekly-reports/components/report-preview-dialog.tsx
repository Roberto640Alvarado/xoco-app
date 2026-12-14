"use client";

import { useState } from "react";
import { EyeOff, Monitor, Send, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { SegmentedControl } from "@/design-system/components/segmented-control";
import { cn } from "@/lib/utils";
import type { PublishedChecklistItem, ReportDocument, WeeklyReportKpis, WeeklyReportSection } from "../types/weekly-reports.types";
import { StoreChecklist } from "./store-checklist";
import { StoreReportView } from "./store-report-view";

type Device = "computadora" | "celular";

interface ReportPreviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  storeName: string;
  /** Título del diálogo (por defecto "Así lo verá {tienda}"). */
  title?: string;
  weekEnd: string;
  kpis: WeeklyReportKpis | undefined;
  sections: readonly WeeklyReportSection[];
  content: ReportDocument;
  /** Tareas para la tienda (solo lectura en la vista previa). */
  checklist?: PublishedChecklistItem[];
  /** false si la tienda tiene el Informe semanal oculto (Administración). */
  visibleToStore?: boolean;
  /** Botón para publicar desde la vista previa (abre la confirmación). Sin él, no se muestra. */
  onPublish?: () => void;
  publishLabel?: string;
}

/**
 * Vista previa de la Pizarra: el informe exactamente como lo verá la tienda
 * (mismo componente que su pantalla), en computadora o en celular. Usa el
 * texto y las secciones de este momento y los números de hoy.
 */
export function ReportPreviewDialog({ open, onOpenChange, storeName, title, weekEnd, kpis, sections, content, checklist = [], visibleToStore, onPublish, publishLabel = "Publicar" }: ReportPreviewDialogProps) {
  const [device, setDevice] = useState<Device>("computadora");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[92dvh] flex-col gap-0 overflow-hidden p-0 sm:max-w-5xl">
        <DialogHeader className="gap-3 border-b border-border px-5 pt-5 pb-4 pr-14">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <DialogTitle className="text-lg font-bold text-foreground">{title ?? `Así lo verá ${storeName}`}</DialogTitle>
              <DialogDescription>Es solo una vista previa: la tienda no ve nada hasta que publiques.</DialogDescription>
            </div>
            <SegmentedControl<Device>
              ariaLabel="Ver como"
              value={device}
              onChange={setDevice}
              options={[
                { value: "computadora", label: "Computadora", icon: <Monitor className="h-3.5 w-3.5" aria-hidden="true" /> },
                { value: "celular", label: "Celular", icon: <Smartphone className="h-3.5 w-3.5" aria-hidden="true" /> },
              ]}
            />
          </div>
          {visibleToStore === false && (
            <p className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-800 dark:text-amber-200">
              <EyeOff className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              {storeName} tiene el Informe semanal oculto: aunque lo publiques, no lo verá hasta que la habiliten en Administración.
            </p>
          )}
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-y-auto bg-muted/50 p-4 sm:p-6">
          {/* key: al cambiar de equipo se vuelve a montar ya con el ancho final (sin animar el ancho: las gráficas se miden una sola vez). */}
          <div
            key={device}
            className={cn(
              "mx-auto",
              device === "celular" ? "max-w-[390px] rounded-[2rem] border-8 border-foreground/80 bg-background p-3 shadow-lg" : "max-w-4xl",
            )}
          >
            <StoreReportView
              storeName={storeName}
              weekEnd={weekEnd}
              subtitle="Vista previa · todavía sin publicar"
              kpis={kpis}
              kpisCaption="Números de hoy. Al publicar se guardan tal como estén ese día."
              sections={sections}
              content={content}
              contentKey={`preview-${device}`}
              checklist={checklist.length > 0 ? <StoreChecklist items={checklist} /> : undefined}
            />
          </div>
        </div>

        <DialogFooter className="m-0 border-t border-border px-5 py-3">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Seguir editando
          </Button>
          {onPublish && (
            <Button type="button" onClick={onPublish}>
              <Send className="h-4 w-4" aria-hidden="true" />
              {publishLabel}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
