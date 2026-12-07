"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ClipboardList, Eye, EyeOff, Info, Store as StoreIcon } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { NoticeCard } from "@/design-system/components/notice-card";
import { Panel } from "@/design-system/components/panel";
import { cn } from "@/lib/utils";
import { useSetWeeklyReportAccess } from "../hooks/use-set-weekly-report-access";
import { useWeekOverview } from "../hooks/use-week-overview";
import { useWeeklyReportAccess } from "../hooks/use-weekly-report-access";
import { currentWeekEnd } from "../lib/report-week";
import { ReportStatusBadge } from "./report-status-badge";

interface PendingChange {
  posConfigIds: number[];
  enabled: boolean;
  /** Nombre de la tienda, o null si es "todas". */
  storeName: string | null;
}

/**
 * Administración → Informe semanal: el Super admin decide qué tiendas ven
 * el Informe semanal, todas de una vez o una por una. Ocultarlo no borra
 * nada: Admin y Finanzas siguen armando el informe en la Pizarra.
 */
export function WeeklyReportAccessPanel() {
  const overview = useWeekOverview(currentWeekEnd());
  const access = useWeeklyReportAccess();
  const setAccess = useSetWeeklyReportAccess();
  const [pending, setPending] = useState<PendingChange | null>(null);

  const stores = overview.data ?? [];
  const enabledIds = new Set(access.data?.enabledPosConfigIds ?? []);
  const isLoading = overview.isLoading || access.isLoading;
  const visibleCount = stores.filter((store) => enabledIds.has(store.posConfigId)).length;
  const percent = stores.length ? (visibleCount / stores.length) * 100 : 0;

  function askAll(enabled: boolean) {
    setAccess.reset();
    // Solo las tiendas que cambian.
    const posConfigIds = stores.filter((store) => enabledIds.has(store.posConfigId) !== enabled).map((store) => store.posConfigId);
    setPending({ posConfigIds, enabled, storeName: null });
  }

  function askOne(posConfigId: number, storeName: string, enabled: boolean) {
    setAccess.reset();
    setPending({ posConfigIds: [posConfigId], enabled, storeName });
  }

  function confirm() {
    if (!pending) return;
    setAccess.mutate({ posConfigIds: pending.posConfigIds, enabled: pending.enabled }, { onSuccess: () => setPending(null) });
  }

  const target = pending?.storeName ?? "todas las tiendas";

  return (
    <div className="flex flex-col gap-4">
      <NoticeCard
        role="note"
        tourId="report-access-note"
        icon={Info}
        title="Ocultarlo no borra nada"
        description="Admin y Finanzas siguen armando y publicando el informe en la Pizarra. La tienda lo ve, con todo lo publicado, cuando la habilites."
        action={
          <Link href="/dashboard/pizarra-semanal" className={buttonVariants({ variant: "outline", size: "sm" })}>
            <ClipboardList className="size-4" aria-hidden="true" />
            Ir a la Pizarra
          </Link>
        }
      />

      {overview.isError ? (
        <NoticeCard tone="warning" icon={StoreIcon} title="No se pudieron cargar las tiendas" description={(overview.error as { message?: string } | null)?.message ?? "Intenta de nuevo en un momento."} />
      ) : (
        <Panel
          flush
          tourId="report-access-list"
          icon={StoreIcon}
          title="Tiendas"
          description="Activa el interruptor para que los Vendedores de la tienda vean su Informe semanal."
          action={
            <div className="flex flex-wrap items-center gap-2" data-tour="report-access-bulk">
              <Button type="button" variant="outline" size="sm" disabled={isLoading || stores.length === 0 || visibleCount === stores.length} onClick={() => askAll(true)}>
                <Check aria-hidden="true" />
                Habilitar todas
              </Button>
              <Button type="button" variant="outline" size="sm" disabled={isLoading || visibleCount === 0} onClick={() => askAll(false)}>
                <EyeOff aria-hidden="true" />
                Ocultar todas
              </Button>
            </div>
          }
        >
          {isLoading ? (
            <div className="flex flex-col gap-2 p-5" aria-hidden="true">
              {Array.from({ length: 3 }).map((_, index) => (
                <Skeleton key={index} className="h-12 w-full" />
              ))}
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3">
                <p className="text-sm text-foreground">
                  <span className="font-semibold tabular-nums">
                    {visibleCount} de {stores.length}
                  </span>{" "}
                  tiendas ven el Informe semanal
                </p>
                <span className="h-1.5 w-32 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                  <span className="block h-full rounded-full bg-emerald-500 transition-[width] duration-500" style={{ width: `${percent}%` }} />
                </span>
              </div>
              <ul className="divide-y divide-border">
                {stores.map((store, index) => {
                  const enabled = enabledIds.has(store.posConfigId);
                  const toggling = setAccess.isPending && setAccess.variables?.posConfigIds.includes(store.posConfigId);
                  return (
                    <li key={store.posConfigId} className="flex items-center justify-between gap-3 px-5 py-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-lg", enabled ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "bg-muted text-muted-foreground")}>
                          {enabled ? <Eye className="size-4" aria-hidden="true" /> : <EyeOff className="size-4" aria-hidden="true" />}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-foreground">{store.storeName}</p>
                          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                            <span>{enabled ? "La tienda lo ve" : "Oculto para la tienda"}</span>
                            <span aria-hidden="true">·</span>
                            <span className="flex items-center gap-1.5">
                              Esta semana: <ReportStatusBadge status={store.status} />
                            </span>
                          </p>
                        </div>
                      </div>
                      <Switch
                        data-tour={index === 0 ? "report-access-switch" : undefined}
                        checked={enabled}
                        disabled={toggling}
                        onCheckedChange={(checked) => askOne(store.posConfigId, store.storeName, checked)}
                        aria-label={`${enabled ? "Ocultar" : "Habilitar"} el Informe semanal en ${store.storeName}`}
                      />
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </Panel>
      )}

      <ConfirmDialog
        open={pending !== null}
        onOpenChange={(open) => !open && setPending(null)}
        title={pending?.enabled ? `¿Mostrar el Informe semanal en ${target}?` : `¿Ocultar el Informe semanal en ${target}?`}
        description={
          pending?.enabled
            ? "Sus Vendedores verán en el menú el Informe semanal con todo lo que ya se publicó y recibirán aviso de los próximos."
            : "Sus Vendedores dejan de ver el Informe semanal y no reciben avisos. No se borra nada y la Pizarra sigue igual para Admin y Finanzas."
        }
        confirmLabel={pending?.enabled ? (pending.storeName ? "Mostrar" : "Habilitar todas") : pending?.storeName ? "Ocultar" : "Ocultar todas"}
        variant={pending?.enabled ? "default" : "destructive"}
        onConfirm={confirm}
        isLoading={setAccess.isPending}
        errorMessage={setAccess.error?.message}
      />
    </div>
  );
}
