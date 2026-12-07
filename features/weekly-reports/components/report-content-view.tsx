"use client";

import { EditorContent, useEditor } from "@tiptap/react";
import { cn } from "@/lib/utils";
import { reportExtensions } from "../lib/report-extensions";
import type { ReportDocument } from "../types/weekly-reports.types";

/**
 * El informe en modo lectura (lo que ve la tienda): mismo editor y mismos
 * bloques que la Pizarra, sin barra ni edición. El contenido se guarda como
 * JSON validado por la API, nunca como HTML.
 */
export function ReportContentView({ content, className }: { content: ReportDocument; className?: string }) {
  const editor = useEditor({
    extensions: reportExtensions(),
    content,
    editable: false,
    immediatelyRender: false,
    editorProps: { attributes: { class: "report-content", "aria-label": "Informe semanal", role: "article" } },
  });

  return (
    <div className={cn(className)}>
      <EditorContent editor={editor} />
    </div>
  );
}
