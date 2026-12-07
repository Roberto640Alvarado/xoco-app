"use client";

import { NodeViewWrapper, type NodeViewProps } from "@tiptap/react";
import { GripVertical, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AiChartView } from "@/design-system/components/ai-chart-view";
import { AiTableView } from "@/design-system/components/ai-table-view";
import type { AiChart, AiTable } from "@/types/ai-visuals";

// Dibujo de las gráficas y tablas traídas de Xoco IA dentro del informe. En
// la Pizarra se pueden arrastrar (agarradera) y quitar; en el informe de la
// tienda solo se ven.

function EditActions({ deleteNode, label }: { deleteNode: () => void; label: string }) {
  return (
    <div className="flex shrink-0 items-center gap-0.5" contentEditable={false}>
      <span data-drag-handle className="flex h-7 w-6 cursor-grab items-center justify-center text-muted-foreground active:cursor-grabbing" title="Arrastra para mover" aria-hidden="true">
        <GripVertical className="h-4 w-4" />
      </span>
      <Button type="button" variant="ghost" size="icon" onClick={deleteNode} className="h-7 w-7 text-muted-foreground hover:text-destructive" aria-label={`Quitar ${label} del informe`} title="Quitar del informe">
        <Trash2 className="h-4 w-4" aria-hidden="true" />
      </Button>
    </div>
  );
}

export function AiChartNodeView({ node, editor, deleteNode, selected }: NodeViewProps) {
  const chart = node.attrs.chart as AiChart;
  return (
    <NodeViewWrapper className="my-4" data-type="ai-chart">
      <AiChartView
        chart={chart}
        className={selected && editor.isEditable ? "ring-2 ring-primary/40" : undefined}
        actions={editor.isEditable ? <EditActions deleteNode={deleteNode} label={`la gráfica ${chart.titulo}`} /> : undefined}
      />
    </NodeViewWrapper>
  );
}

export function AiTableNodeView({ node, editor, deleteNode, selected }: NodeViewProps) {
  const table = node.attrs.table as AiTable;
  return (
    <NodeViewWrapper className="my-4" data-type="ai-table">
      <AiTableView
        table={table}
        className={selected && editor.isEditable ? "ring-2 ring-primary/40" : undefined}
        actions={editor.isEditable ? <EditActions deleteNode={deleteNode} label={`la tabla ${table.titulo}`} /> : undefined}
      />
    </NodeViewWrapper>
  );
}
