import type { ReactNode } from "react";
import { AiTableView } from "@/design-system/components/ai-table-view";
import type { AiTable } from "../types/ai-chat.types";
import { CopyButton } from "@/design-system/components/copy-button";
import { tableToTsv } from "../lib/copy-text";
import { exportTableToPdf, exportTablesToExcel } from "../lib/answer-export";
import { ExportButtons } from "./export-buttons";

/** Tabla que pidió Xoco IA, con Excel, PDF y Copiar. */
export function ChatTable({ table, extraActions }: { table: AiTable; extraActions?: ReactNode }) {
  return (
    <AiTableView
      table={table}
      actions={
        <>
          {extraActions}
          <ExportButtons subject="tabla" onExcel={() => exportTablesToExcel([table])} onPdf={() => exportTableToPdf(table)} />
          <CopyButton value={tableToTsv(table)} label="Copiar" variant="ghost" size="sm" className="h-7 shrink-0 px-2 text-xs font-normal text-muted-foreground" />
        </>
      }
    />
  );
}
