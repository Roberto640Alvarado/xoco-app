"use client";

import { useState } from "react";
import { Check, FilePlus2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ReportableBlock } from "../types/ai-chat.types";

interface AddToReportButtonProps {
  blocks: ReportableBlock[];
  onAdd: (blocks: ReportableBlock[]) => void;
  /** Texto del botón (ej. "Al informe" en una gráfica, "Agregar al informe" en la respuesta). */
  label?: string;
  className?: string;
}

// Lleva parte de una respuesta de Xoco IA al informe semanal (Pizarra) y
// confirma un par de segundos con "Agregado".
export function AddToReportButton({ blocks, onAdd, label = "Al informe", className }: AddToReportButtonProps) {
  const [added, setAdded] = useState(false);

  function handleClick() {
    onAdd(blocks);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={handleClick}
      disabled={blocks.length === 0}
      className={cn("h-7 shrink-0 gap-1 px-2 text-xs font-medium text-primary hover:text-primary", className)}
      aria-label={added ? "Agregado al informe" : `${label}: agregar al informe semanal`}
    >
      {added ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" />}
      {added ? "Agregado" : label}
    </Button>
  );
}
