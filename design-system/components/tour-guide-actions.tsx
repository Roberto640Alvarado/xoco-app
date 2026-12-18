"use client";

import { Compass, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface TourGuideActionsProps {
  onStart: () => void;
  /** Si viene, se muestra el botón ⓘ que abre la explicación (modal). */
  onInfo?: () => void;
  infoLabel?: string;
  tourLabel?: string;
  /** Puntito de "tour sin ver" sobre la brújula. */
  showNewDot?: boolean;
}

/**
 * Versión compacta del tour guiado: dos botones de ícono (brújula para iniciar
 * el tour y ⓘ para el modal de información) que van al final de la fila de
 * controles del encabezado, separados por una línea. Reemplaza a
 * `TourGuideCard` cuando la pantalla necesita el espacio.
 */
export function TourGuideActions({
  onStart,
  onInfo,
  infoLabel = "Más información",
  tourLabel = "Iniciar tour guiado",
  showNewDot = false,
}: TourGuideActionsProps) {
  return (
    <div role="group" aria-label="Ayuda de la pantalla" className="flex items-center gap-2">
      <span aria-hidden="true" className="mx-1 hidden h-6 w-px bg-border sm:block" />
      <Tooltip>
        <TooltipTrigger
          render={<Button type="button" variant="outline" size="icon" onClick={onStart} aria-label={tourLabel} className="relative" />}
        >
          <Compass className="size-4" aria-hidden="true" />
          {showNewDot && (
            <span className="absolute -right-1 -top-1 flex size-2.5" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-70 motion-safe:animate-ping" />
              <span className="relative inline-flex size-2.5 rounded-full bg-amber-500" />
            </span>
          )}
        </TooltipTrigger>
        <TooltipContent>{tourLabel}</TooltipContent>
      </Tooltip>
      {onInfo && (
        <Tooltip>
          <TooltipTrigger
            render={<Button type="button" variant="outline" size="icon" onClick={onInfo} aria-label={infoLabel} />}
          >
            <Info className="size-4" aria-hidden="true" />
          </TooltipTrigger>
          <TooltipContent>{infoLabel}</TooltipContent>
        </Tooltip>
      )}
    </div>
  );
}
