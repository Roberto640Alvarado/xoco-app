"use client";

import type { ReactNode } from "react";
import { AiChartView } from "@/design-system/components/ai-chart-view";
import type { AiChart } from "../types/ai-chat.types";
import { chartToTable, exportTableToPdf, exportTablesToExcel } from "../lib/answer-export";
import { ExportButtons } from "./export-buttons";

/** Gráfica que pidió Xoco IA (barras, líneas, área o pastel), con Excel y PDF. */
export function ChatChart({ chart, extraActions }: { chart: AiChart; extraActions?: ReactNode }) {
  return (
    <AiChartView
      chart={chart}
      actions={
        <div className="-mr-1.5 flex shrink-0 items-center gap-0.5">
          {extraActions}
          <ExportButtons subject="datos de la gráfica" onExcel={() => exportTablesToExcel([chartToTable(chart)])} onPdf={() => exportTableToPdf(chartToTable(chart))} />
        </div>
      }
    />
  );
}
