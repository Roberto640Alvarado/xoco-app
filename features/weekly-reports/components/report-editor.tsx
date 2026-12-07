"use client";

import { forwardRef, useImperativeHandle, useRef } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import { cn } from "@/lib/utils";
import { aiBlocksToContent, type ReportAiBlock } from "../lib/ai-blocks-to-content";
import { REPORT_PLACEHOLDER, reportExtensions } from "../lib/report-extensions";
import type { ReportDocument } from "../types/weekly-reports.types";
import { ReportEditorToolbar } from "./report-editor-toolbar";

export interface ReportEditorHandle {
  /** Inserta lo traído de Xoco IA donde está el cursor (o al final si no se ha tocado el editor). */
  insertAiBlocks: (blocks: ReportAiBlock[]) => void;
  /** Texto plano del informe (para copiar). */
  getText: () => string;
  /** Documento actual (para la vista previa). */
  getContent: () => ReportDocument;
}

interface ReportEditorProps {
  initialContent: ReportDocument;
  onChange: (content: ReportDocument) => void;
  className?: string;
}

/**
 * Editor WYSIWYG de la Pizarra (Tiptap): títulos, formato, listas, pendientes,
 * citas, enlaces y las gráficas/tablas de Xoco IA. El contenido inicial se
 * lee una sola vez al montar: para recargar (otra tienda, otra semana o
 * conflicto) el padre lo vuelve a montar con otra `key`.
 */
export const ReportEditor = forwardRef<ReportEditorHandle, ReportEditorProps>(function ReportEditor({ initialContent, onChange, className }, ref) {
  const touchedRef = useRef(false);
  const editor = useEditor({
    extensions: reportExtensions(REPORT_PLACEHOLDER),
    content: initialContent,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: "report-content min-h-[360px] px-5 py-4 focus:outline-none sm:px-8 sm:py-6",
        "aria-label": "Contenido del informe semanal",
      },
    },
    onFocus: () => {
      touchedRef.current = true;
    },
    onUpdate: ({ editor: current }) => onChange(current.getJSON() as ReportDocument),
  });

  useImperativeHandle(
    ref,
    () => ({
      insertAiBlocks(blocks) {
        if (!editor) return;
        const content = aiBlocksToContent(blocks);
        if (content.length === 0) return;
        const chain = editor.chain();
        // Sin cursor todavía: al final del informe.
        if (!touchedRef.current) chain.focus("end");
        else chain.focus();
        chain.insertContent(content).scrollIntoView().run();
        touchedRef.current = true;
      },
      getText() {
        return editor?.getText({ blockSeparator: "\n\n" }) ?? "";
      },
      getContent() {
        return (editor?.getJSON() as ReportDocument | undefined) ?? initialContent;
      },
    }),
    [editor, initialContent],
  );

  return (
    <div className={cn("flex flex-col rounded-2xl border border-border bg-card shadow-xs", className)}>
      <div className="sticky top-0 z-10 overflow-hidden rounded-t-2xl">{editor && <ReportEditorToolbar editor={editor} />}</div>
      <EditorContent editor={editor} />
    </div>
  );
});
