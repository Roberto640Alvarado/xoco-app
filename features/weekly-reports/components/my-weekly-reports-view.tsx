"use client";

import { useState } from "react";
import { parseAsString, useQueryState } from "nuqs";
import { ChevronLeft, ChevronRight, FileText, Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ChocolateLoader } from "@/design-system/components/chocolate-loader";
import { CopyButton } from "@/design-system/components/copy-button";
import { NoticeCard } from "@/design-system/components/notice-card";
import { formatCurrency, formatDateTime, formatInteger } from "@/lib/format";
import { useMyWeeklyReport } from "../hooks/use-my-weekly-report";
import { useMyWeeklyReports } from "../hooks/use-my-weekly-reports";
import { kpisToText } from "../lib/kpis-to-visuals";
import { ALL_REPORT_SECTIONS } from "../lib/report-sections";
import { currentWeekEnd, shiftDays, weekLabel } from "../lib/report-week";
import type { PublishedWeeklyReport } from "../types/weekly-reports.types";
import { MyReportChecklist } from "./my-report-checklist";
import { StoreReportView } from "./store-report-view";

const PAGE_SIZE = 12;

function reportText(report: PublishedWeeklyReport, body: string): string {
  const header = `Informe semanal · ${report.storeName} · ${weekLabel(report.weekEnd)}`;
  const numbers = report.kpis ? kpisToText(report.kpis, { money: formatCurrency, integer: formatInteger }) : "";
  return [header, numbers, body].filter(Boolean).join("\n\n");
}

/** Texto plano del documento del informe (para copiar). */
function documentText(node: PublishedWeeklyReport["content"]): string {
  const walk = (current: { text?: string; content?: unknown[]; type?: string }): string => {
    if (current.type === "text") return current.text ?? "";
    if (current.type === "aiChart") return "[Gráfica]";
    if (current.type === "aiTable") return "[Tabla]";
    const children = (current.content ?? []) as { text?: string; content?: unknown[]; type?: string }[];
    const separator = current.type === "doc" || current.type?.endsWith("List") ? "\n" : "";
    const text = children.map(walk).join(separator);
    return current.type === "listItem" || current.type === "taskItem" ? `• ${text}` : text;
  };
  return walk(node);
}

/**
 * Informe semanal de la tienda (Vendedor): la lista de semanas que ya
 * publicaron Admin/Finanzas y el informe elegido, con los números de la
 * semana tal como estaban al publicarse. Solo se ve su propia tienda: la API
 * la fuerza con la tienda asignada al usuario.
 */
export function MyWeeklyReportsView() {
  const [page, setPage] = useState(1);
  const list = useMyWeeklyReports(page, PAGE_SIZE);
  const [selected, setSelected] = useQueryState("informe", parseAsString);
  const items = list.data?.items ?? [];
  const reportId = selected ?? (page === 1 ? (items[0]?.id ?? null) : null);
  const report = useMyWeeklyReport(reportId);
  const totalPages = list.data?.meta.totalPages ?? 1;
  const thisWeek = currentWeekEnd();
  const lastWeek = shiftDays(thisWeek, -7);

  const weekHint = (weekEnd: string, publishedAt: string) => (weekEnd === thisWeek ? "Esta semana" : weekEnd === lastWeek ? "Semana pasada" : `Publicado ${formatDateTime(publishedAt)}`);

  // Selector de semana: va en el encabezado del informe (sin tarjetas aparte).
  const weekPicker = (
    <nav aria-label="Informes por semana" data-tour="weekly-list" className="flex min-w-0 flex-1 items-center gap-1 sm:flex-none">
      {totalPages > 1 && (
        <Button type="button" variant="ghost" size="icon-sm" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page <= 1} aria-label="Semanas más recientes">
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </Button>
      )}
      <Select value={reportId ?? undefined} onValueChange={(next) => void setSelected(next)}>
        <SelectTrigger aria-label="Semana del informe" className="h-9 w-full min-w-0 rounded-lg px-3 text-sm font-semibold sm:w-52">
          <SelectValue placeholder="Elige la semana">
            {(raw: string) => {
              const item = items.find((week) => week.id === raw);
              return item ? weekLabel(item.weekEnd) : "Elige la semana";
            }}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {items.map((item) => (
            <SelectItem key={item.id} value={item.id}>
              <span className="flex flex-col">
                <span className="font-semibold">{weekLabel(item.weekEnd)}</span>
                <span className="text-xs text-muted-foreground">{weekHint(item.weekEnd, item.publishedAt)}</span>
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {totalPages > 1 && (
        <Button type="button" variant="ghost" size="icon-sm" onClick={() => setPage((current) => Math.min(totalPages, current + 1))} disabled={page >= totalPages} aria-label="Semanas anteriores">
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      )}
    </nav>
  );

  if (list.isSuccess && list.data.meta.total === 0) {
    return (
      <div className="flex flex-col gap-4">
        <NoticeCard tone="info" icon={Inbox} title="Todavía no hay informes" description="Cuando Admin o Finanzas publiquen el informe semanal de tu tienda, aparecerá aquí y te llegará un aviso." />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex min-w-0 flex-col gap-4" data-tour="weekly-report">
        {report.isLoading || (list.isLoading && !reportId) ? (
          <div className="flex min-h-[320px] items-center justify-center rounded-2xl border border-border bg-card">
            <ChocolateLoader size="sm" label="Abriendo el informe…" />
          </div>
        ) : report.isError || !report.data ? (
          <NoticeCard tone="warning" icon={FileText} title="Ese informe ya no está disponible" description="Puede que lo hayan retirado. Elige otra semana." />
        ) : (
          <StoreReportView
            storeName={report.data.storeName}
            weekEnd={report.data.weekEnd}
            subtitle={`Publicado el ${formatDateTime(report.data.publishedAt)}`}
            kpis={report.data.kpis}
            kpisCaption="Son los números del día en que se publicó, de los reportes del panel."
            sections={report.data.sections ?? ALL_REPORT_SECTIONS}
            content={report.data.content}
            contentKey={`${report.data.id}-${report.data.publishedAt}`}
            checklist={report.data.checklist && report.data.checklist.length > 0 ? <MyReportChecklist reportId={report.data.id} items={report.data.checklist} /> : undefined}
            actions={
              <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
                {weekPicker}
                <CopyButton value={() => reportText(report.data, documentText(report.data.content))} label="Copiar" variant="outline" size="sm" className="h-9" />
              </div>
            }
          />
        )}
      </div>
    </div>
  );
}
