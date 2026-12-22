"use client";

import Link from "next/link";
import { parseAsInteger, useQueryStates } from "nuqs";
import { ArrowRight, ChevronLeft, ChevronRight, History, ListChecks, Store } from "lucide-react";
import { buttonVariants, Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { NoticeCard } from "@/design-system/components/notice-card";
import { SectionCard } from "@/design-system/components/section-card";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useStoreWeeklyHistory } from "../hooks/use-store-weekly-history";
import { useWeekOverview } from "../hooks/use-week-overview";
import { currentWeekEnd, weekLabel } from "../lib/report-week";
import type { WeeklyReportHistoryItem } from "../types/weekly-reports.types";
import { ReportStatusBadge } from "./report-status-badge";

const PAGE_SIZE = 12;

/** "rogelio@xocolatisimo.com.sv" → "rogelio". */
function shortEmail(email: string): string {
  return email.split("@")[0] ?? email;
}

/** Avance de las tareas que la tienda marcó en esa semana. */
function TasksProgress({ tasks }: { tasks: WeeklyReportHistoryItem["tasks"] }) {
  if (!tasks) return <span className="text-sm text-muted-foreground">Sin tareas publicadas</span>;
  const percent = Math.round((tasks.done / tasks.total) * 100);
  const complete = tasks.done === tasks.total;
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <span className="flex items-center gap-1.5 text-sm">
        <ListChecks className={cn("size-4", complete ? "text-emerald-600 dark:text-emerald-300" : "text-muted-foreground")} aria-hidden="true" />
        <span className="font-semibold tabular-nums text-foreground">
          {tasks.done} de {tasks.total}
        </span>
        <span className="text-muted-foreground">{tasks.total === 1 ? "tarea cumplida" : "tareas cumplidas"}</span>
      </span>
      <span className="h-1.5 w-full max-w-48 overflow-hidden rounded-full bg-muted" aria-hidden="true">
        <span className={cn("block h-full rounded-full", complete ? "bg-emerald-500" : "bg-primary")} style={{ width: `${percent}%` }} />
      </span>
    </div>
  );
}

function WeekRow({ item, isCurrent }: { item: WeeklyReportHistoryItem; isCurrent: boolean }) {
  const year = item.weekEnd.slice(0, 4);
  const href = `/dashboard/pizarra-semanal?tienda=${item.posConfigId}&semana=${item.weekEnd}`;
  return (
    <li className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 shadow-xs sm:flex-row sm:items-center sm:gap-6 sm:p-5">
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-base font-semibold tracking-tight text-foreground">
            {weekLabel(item.weekEnd)} <span className="font-normal text-muted-foreground">{year}</span>
          </h3>
          <ReportStatusBadge status={item.status} size="sm" />
          {isCurrent && <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">Esta semana</span>}
        </div>
        <p className="text-xs text-muted-foreground">
          {item.updatedAt ? `Editó ${item.updatedByEmail ? shortEmail(item.updatedByEmail) : "—"} · ${formatDateTime(item.updatedAt)}` : "Sin cambios guardados"}
          {item.publishedAt && ` · Publicado ${formatDateTime(item.publishedAt)}`}
        </p>
      </div>
      <div className="sm:w-56">
        <TasksProgress tasks={item.tasks} />
      </div>
      <Link href={href} className={cn(buttonVariants({ variant: "outline", size: "sm" }), "shrink-0 self-start sm:self-center")}>
        Abrir
        <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </li>
  );
}

/**
 * Semanas anteriores de la Pizarra (Admin y Finanzas): se elige una tienda y
 * se ven todas sus semanas guardadas, con su estado, quién la editó y cuántas
 * tareas marcó la tienda. "Abrir" lleva a la Pizarra en esa semana.
 */
export function WeeklyHistoryView() {
  const [params, setParams] = useQueryStates({
    tienda: parseAsInteger,
    pagina: parseAsInteger.withDefault(1),
  });
  const thisWeek = currentWeekEnd();
  const overview = useWeekOverview(thisWeek);
  const stores = overview.data ?? [];
  const posConfigId = params.tienda ?? stores[0]?.posConfigId ?? null;
  const history = useStoreWeeklyHistory(posConfigId, params.pagina, PAGE_SIZE, "recent");
  const items = history.data?.items ?? [];
  const meta = history.data?.meta;
  const storeName = stores.find((store) => store.posConfigId === posConfigId)?.storeName ?? "";

  return (
    <div className="flex flex-col gap-4">
      <SectionCard icon={History} title="Semanas anteriores" description="Cada semana de la pizarra de la tienda, de la más reciente a la más antigua.">
        {overview.isLoading ? (
          <Skeleton className="h-9 w-48 rounded-lg" />
        ) : (
          <Select value={posConfigId === null ? undefined : String(posConfigId)} onValueChange={(next) => void setParams({ tienda: Number(next), pagina: null })}>
            <SelectTrigger aria-label="Tienda" className="h-9 w-full rounded-lg px-3 text-sm font-semibold sm:w-auto sm:min-w-[12rem]">
              <Store className="size-4 text-muted-foreground" aria-hidden="true" />
              <SelectValue>{(raw: string) => stores.find((store) => store.posConfigId === Number(raw))?.storeName ?? "Elige una tienda"}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {stores.map((store) => (
                <SelectItem key={store.posConfigId} value={String(store.posConfigId)}>
                  {store.storeName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </SectionCard>

      {overview.isError ? (
        <NoticeCard tone="warning" icon={Store} title="No se pudieron cargar las tiendas" description="Intenta de nuevo en un momento." />
      ) : !overview.isLoading && stores.length === 0 ? (
        <NoticeCard tone="warning" icon={Store} title="No hay tiendas activas" description="La pizarra se arma por tienda y Odoo no devolvió ninguna tienda activa." />
      ) : history.isLoading || posConfigId === null ? (
        <ul className="flex flex-col gap-3" aria-busy="true">
          {[0, 1, 2, 3].map((index) => (
            <Skeleton key={index} className="h-[88px] rounded-2xl" />
          ))}
        </ul>
      ) : history.isError ? (
        <NoticeCard tone="warning" icon={History} title="No se pudo cargar el historial" description="Intenta de nuevo en un momento." />
      ) : items.length === 0 ? (
        <NoticeCard tone="info" icon={History} title={`${storeName || "Esta tienda"} todavía no tiene semanas guardadas`} description="Cuando se guarde algo en su pizarra, la semana aparece aquí." />
      ) : (
        <>
          <ul className={cn("flex flex-col gap-3 transition-opacity", history.isFetching && history.isPlaceholderData && "opacity-60")}>
            {items.map((item) => (
              <WeekRow key={item.id ?? item.weekEnd} item={item} isCurrent={item.weekEnd === thisWeek} />
            ))}
          </ul>
          {meta && meta.totalPages > 1 && (
            <nav aria-label="Páginas" className="flex items-center justify-between gap-3">
              <span className="text-sm text-muted-foreground tabular-nums">
                Página {meta.page} de {meta.totalPages} · {meta.total} semanas
              </span>
              <div className="flex gap-2">
                <Button type="button" variant="outline" size="sm" disabled={meta.page <= 1} onClick={() => void setParams({ pagina: meta.page - 1 })}>
                  <ChevronLeft className="size-4" aria-hidden="true" />
                  Anterior
                </Button>
                <Button type="button" variant="outline" size="sm" disabled={meta.page >= meta.totalPages} onClick={() => void setParams({ pagina: meta.page + 1 })}>
                  Siguiente
                  <ChevronRight className="size-4" aria-hidden="true" />
                </Button>
              </div>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
