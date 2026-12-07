"use client";

import { CheckCircle2, CircleDashed, EyeOff, PenLine, RefreshCw, Store as StoreIcon, type LucideIcon } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectSeparator, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { ALL_STORES_ID, ALL_STORES_NAME } from "../lib/all-stores";
import type { WeeklyReportStatus, WeeklyReportSummary } from "../types/weekly-reports.types";
import { STATUS_LABEL } from "./report-status-badge";

const STATUS_ICON: Record<WeeklyReportStatus, { icon: LucideIcon; className: string }> = {
  SIN_EMPEZAR: { icon: CircleDashed, className: "text-muted-foreground" },
  BORRADOR: { icon: PenLine, className: "text-amber-600 dark:text-amber-300" },
  PUBLICADO: { icon: CheckCircle2, className: "text-emerald-600 dark:text-emerald-300" },
  CAMBIOS_SIN_PUBLICAR: { icon: RefreshCw, className: "text-sky-600 dark:text-sky-300" },
};

interface StoreStatusSelectProps {
  stores: WeeklyReportSummary[] | undefined;
  isLoading?: boolean;
  /** posConfigId elegido; 0 = Todas las tiendas. */
  value: number | null;
  onChange: (posConfigId: number) => void;
  /** Tiendas con el Informe semanal oculto (Administración). */
  hiddenIds?: ReadonlySet<number>;
  /** Incluye "Todas las tiendas" (por defecto sí). */
  includeAll?: boolean;
  /** Nombre del selector para lectores de pantalla. */
  ariaLabel?: string;
  className?: string;
}

/**
 * Selector de tienda de la Pizarra: "Todas las tiendas" (un informe que se
 * manda a todas, cada una con sus números) o una en específico. Cada opción
 * dice el estado de su informe con ícono y texto; "Todas" dice cuántas van
 * publicadas.
 */
export function StoreStatusSelect({ stores, isLoading, value, onChange, hiddenIds, includeAll = true, ariaLabel = "Tienda del informe", className }: StoreStatusSelectProps) {
  if (isLoading || !stores) return <Skeleton className={cn("h-9 w-full rounded-lg sm:w-48", className)} />;

  const published = stores.filter((store) => store.status === "PUBLICADO").length;
  const allLabel = `${published} de ${stores.length} publicadas`;
  const labelFor = (id: number) => (id === ALL_STORES_ID ? ALL_STORES_NAME : (stores.find((store) => store.posConfigId === id)?.storeName ?? "Elige una tienda"));

  return (
    <Select value={value === null ? undefined : String(value)} onValueChange={(next) => onChange(Number(next))}>
      <SelectTrigger aria-label={ariaLabel} className={cn("h-9 w-full rounded-lg px-3 text-sm font-semibold sm:w-auto sm:min-w-[12rem]", className)}>
        <SelectValue>{(raw: string) => labelFor(Number(raw))}</SelectValue>
      </SelectTrigger>
      <SelectContent className="min-w-[18rem]">
        {includeAll && (
          <SelectItem value={String(ALL_STORES_ID)}>
            <span className="flex w-full items-center gap-2">
              <StoreIcon className="size-4 text-primary" aria-hidden="true" />
              <span className="flex min-w-0 flex-col">
                <span className="font-semibold">{ALL_STORES_NAME}</span>
                <span className="text-xs text-muted-foreground">Un informe para todas · {allLabel}</span>
              </span>
            </span>
          </SelectItem>
        )}
        {includeAll && <SelectSeparator />}
        {stores.map((store) => {
          const status = STATUS_ICON[store.status];
          const Icon = status.icon;
          const hidden = hiddenIds?.has(store.posConfigId) ?? false;
          return (
            <SelectItem key={store.posConfigId} value={String(store.posConfigId)}>
              <span className="flex w-full items-center gap-2">
                <Icon className={cn("size-4", status.className)} aria-hidden="true" />
                <span className="flex min-w-0 flex-col">
                  <span className="flex items-center gap-1.5">
                    {store.storeName}
                    {hidden && (
                      <span title="La tienda no ve el Informe semanal" className="flex items-center text-muted-foreground">
                        <EyeOff className="size-3.5" aria-hidden="true" />
                        <span className="sr-only">(oculto para la tienda)</span>
                      </span>
                    )}
                  </span>
                  <span className="text-xs text-muted-foreground">{STATUS_LABEL[store.status]}</span>
                </span>
              </span>
            </SelectItem>
          );
        })}
      </SelectContent>
    </Select>
  );
}
