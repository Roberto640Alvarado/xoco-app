"use client";

import { useState } from "react";
import { AlertTriangle, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { NoticeCard } from "@/design-system/components/notice-card";
import { useChecklistTemplates } from "../hooks/use-checklist-templates";
import { newChecklistId } from "../lib/checklist-format";
import type { ChecklistBlockTemplate, ChecklistLevel } from "../types/store-checklists.types";
import { ChecklistBlockEditor } from "./checklist-block-editor";

/**
 * Plantilla de una lista: sus bloques y actividades. Lo que se guarde aquí es
 * lo que ven las tiendas desde ese momento.
 */
export function ChecklistTemplatesEditor({ level }: { level: ChecklistLevel }) {
  const templates = useChecklistTemplates();
  const [newBlocks, setNewBlocks] = useState<ChecklistBlockTemplate[]>([]);

  if (templates.isLoading) {
    return (
      <div className="flex flex-col gap-3">
        <Skeleton className="h-40 rounded-2xl" />
        <Skeleton className="h-40 rounded-2xl" />
      </div>
    );
  }
  if (templates.isError || !templates.data) {
    return <NoticeCard tone="warning" icon={AlertTriangle} title="No se pudo cargar la plantilla" description={(templates.error as { message?: string } | null)?.message ?? "Intenta de nuevo."} />;
  }

  const saved = templates.data.filter((block) => block.level === level);
  const pending = newBlocks.filter((block) => !saved.some((other) => other.key === block.key));

  function addBlock() {
    const order = [...saved, ...pending].reduce((max, block) => Math.max(max, block.order), 0) + 1;
    const block: ChecklistBlockTemplate = { key: newChecklistId(`${level.toLowerCase()}-`), level, label: "", startTime: null, endTime: null, order, items: [{ id: newChecklistId("a"), title: "", minutes: null }] };
    setNewBlocks((current) => [...current, block]);
  }

  return (
    <div className="flex flex-col gap-4">
      {saved.map((block) => (
        <ChecklistBlockEditor key={`${block.key}-${JSON.stringify(block).length}`} block={block} />
      ))}
      {pending.map((block) => (
        <ChecklistBlockEditor
          key={block.key}
          block={block}
          isNew
          onDiscardNew={() => setNewBlocks((current) => current.filter((other) => other.key !== block.key))}
          onSaved={() => setNewBlocks((current) => current.filter((other) => other.key !== block.key))}
        />
      ))}
      {saved.length === 0 && pending.length === 0 && <p className="text-sm text-muted-foreground">Esta lista no tiene bloques.</p>}
      <Button type="button" variant="outline" onClick={addBlock} className="self-start">
        <Plus className="size-4" aria-hidden="true" />
        Agregar bloque
      </Button>
    </div>
  );
}
