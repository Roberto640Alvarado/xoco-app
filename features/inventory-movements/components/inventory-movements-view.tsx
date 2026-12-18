"use client";

import { useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeftRight, Hourglass, PackageMinus, Plus, Store as StoreIcon } from "lucide-react";
import { SectionCard } from "@/design-system/components/section-card";
import { CardHeading } from "@/design-system/components/card-heading";
import { SegmentedControl } from "@/design-system/components/segmented-control";
import { InventoryGuideBar } from "@/features/inventory-guide/components/inventory-guide-bar";
import { StoreSelect } from "@/components/filters/store-select";
import { DateRangeFilter, type DateRangeValue } from "@/components/filters/date-range-filter";
import { todayIsoDate } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { ExportExcelButton } from "@/components/ui/export-excel-button";
import { useStores } from "@/features/sales/hooks/use-stores";
import { useVendedorStoreFilter } from "@/features/sales/hooks/use-vendedor-store-filter";
import { useAuthStore } from "@/store/auth-store";
import { useInventoryMovements } from "../hooks/use-inventory-movements";
import { useMovementsInbox } from "../hooks/use-movements-inbox";
import { markSeen } from "../lib/last-seen";
import { movementsSheet } from "../lib/movements-export";
import type { InventoryMovement } from "../types/inventory-movement.types";
import { CreateMovementDialog } from "./create-movement-dialog";
import { MovementsTable } from "./movements-table";

// Merma, regalías y degustaciones (salidas). Las solicitudes de stock
// (entradas) viven en su propia pantalla — ver InventoryRequestsView.
// Mismo criterio de scoping por tienda que el resto del dashboard
// (useVendedorStoreFilter + StoreSelect lockedToSingleStore): el Vendedor
// entra forzado a su propia tienda y no puede confirmar/rechazar lo que él
// mismo reporta (canResolve = false). Admin/Finanzas, además de ver una
// tienda a la vez, pueden pasar a "Pendientes de todas las tiendas".
const STORE_DAY = new Intl.DateTimeFormat("en-CA", { timeZone: "America/El_Salvador" });

// Por defecto, lo que va del año: un pendiente no se esconde por antiguo dentro del año.
function thisYear(): DateRangeValue {
  const today = todayIsoDate();
  return { dateFrom: `${today.slice(0, 4)}-01-01`, dateTo: today };
}

/** ¿El movimiento cae dentro del rango? Se compara el día en El Salvador (YYYY-MM-DD). */
function inRange(iso: string, range: DateRangeValue): boolean {
  const day = STORE_DAY.format(new Date(iso));
  return day >= range.dateFrom && day <= range.dateTo;
}

export function InventoryMovementsView() {
  const user = useAuthStore((state) => state.user);
  const canResolve = user?.role === "SUPER_ADMIN" || user?.role === "FINANZAS";
  const queryClient = useQueryClient();

  // Al abrir la pantalla, lo resuelto ya se ve en la tabla: se marca como
  // visto y se recalcula el aviso del menú (ver useMovementNotifications).
  const userEmail = user?.email;
  useEffect(() => {
    if (!userEmail) return;
    markSeen(userEmail);
    queryClient.invalidateQueries({ queryKey: ["inventory", "notifications"] });
  }, [userEmail, queryClient]);

  const { isVendedor, defaultPosConfigId } = useVendedorStoreFilter();
  const { data: stores, isLoading: storesLoading } = useStores();
  const [posConfigId, setPosConfigId] = useState<number | undefined>(defaultPosConfigId);
  const [createOpen, setCreateOpen] = useState(false);
  const [allStoresPending, setAllStoresPending] = useState(false);
  const [range, setRange] = useState<DateRangeValue>(thisYear);

  // Autoselección de la primera tienda para Admin/Finanzas (Vendedor ya
  // arranca en la suya vía defaultPosConfigId) — ajuste de estado durante el
  // render, no un useEffect.
  if (posConfigId === undefined && !isVendedor && stores && stores.length > 0) {
    setPosConfigId(stores[0].id);
  }

  const movements = useInventoryMovements(allStoresPending ? undefined : posConfigId);
  const inbox = useMovementsInbox(canResolve && allStoresPending);
  const selectedStore = stores?.find((store) => store.id === posConfigId);
  const storeNames = useMemo(() => new Map((stores ?? []).map((store) => [store.id, store.name])), [stores]);

  const source = allStoresPending ? inbox : movements;
  // Filtro por fecha del movimiento (día de El Salvador), sobre lo que ya trae la API.
  const rows = useMemo(
    () => (source.data ?? []).filter((movement) => inRange(movement.occurredAt, range)),
    [source.data, range],
  );
  // Lo que queda tras los filtros de la tabla, de TODAS las páginas: es lo que baja el Excel.
  const [filteredRows, setFilteredRows] = useState<InventoryMovement[]>([]);
  const exportName = allStoresPending ? "movimientos-pendientes-todas-las-tiendas" : `movimientos${selectedStore ? `-${selectedStore.name}` : ""}`;

  return (
    <div className="flex flex-col gap-4">
      <SectionCard
        icon={PackageMinus}
        title="Movimientos"
        singleLineControls
        className="sm:flex-col sm:items-stretch xl:flex-row xl:items-center"
        description={
          isVendedor
            ? "Registra lo que llega (entradas) y lo que sale: mermas, regalías y degustaciones."
            : "Entradas manuales, mermas, regalías y degustaciones."
        }
      >
        <StoreSelect
          stores={stores}
          isLoading={storesLoading}
          value={posConfigId}
          onChange={(next) => {
            setPosConfigId(next);
            setAllStoresPending(false);
          }}
          hideAllStoresOption
          lockedToSingleStore={isVendedor}
          tourId="mov-store"
        />
        <Button type="button" data-tour="mov-new" onClick={() => setCreateOpen(true)} disabled={posConfigId == null}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Registrar movimiento
        </Button>
        <ExportExcelButton
          filename={exportName}
          size="default"
          tourId="mov-export"
          disabled={source.isLoading || filteredRows.length === 0}
          sheets={() => [movementsSheet(filteredRows, allStoresPending ? storeNames : undefined)]}
        />
        <InventoryGuideBar variant="inline" />
      </SectionCard>

      {!allStoresPending && posConfigId === undefined ? (
        <div className="flex h-40 items-center justify-center rounded-2xl border border-border bg-card text-sm text-muted-foreground shadow-xs">
          {storesLoading ? "Cargando tiendas..." : "Selecciona una tienda para ver sus movimientos."}
        </div>
      ) : (
        <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
          <CardHeading
            icon={ArrowLeftRight}
            title={allStoresPending ? "Pendientes de todas las tiendas" : `Movimientos${selectedStore ? ` de ${selectedStore.name}` : ""}`}
            description={
              allStoresPending
                ? "Lo que reportaron las tiendas y falta confirmar o rechazar."
                : "Toca una fila para ver el detalle" + (canResolve ? " y confirmar o rechazar lo pendiente." : ".")
            }
            className="p-4 sm:p-5"
            action={
              <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
                <DateRangeFilter value={range} onChange={setRange} maxDate={todayIsoDate()} />
                {canResolve && (
                  <div data-tour="mov-pending">
                    <SegmentedControl
                      ariaLabel="Qué movimientos ver"
                      value={allStoresPending ? "pending" : "store"}
                      onChange={(next) => setAllStoresPending(next === "pending")}
                      options={[
                        { value: "store", label: selectedStore?.name ?? "Esta tienda", icon: <StoreIcon className="size-3.5" aria-hidden="true" /> },
                        { value: "pending", label: "Pendientes de todas", icon: <Hourglass className="size-3.5" aria-hidden="true" /> },
                      ]}
                      className="h-9"
                    />
                  </div>
                )}
              </div>
            }
          />
          <MovementsTable
            movements={rows}
            isLoading={source.isLoading}
            isError={source.isError}
            errorMessage={source.error?.message}
            canResolve={canResolve}
            storeNames={allStoresPending ? storeNames : undefined}
            onFilteredRowsChange={setFilteredRows}
            emptyMessage={
              (source.data?.length ?? 0) > 0
                ? "No hay movimientos en este rango de fechas."
                : allStoresPending
                  ? "No hay entradas, mermas, regalías ni degustaciones pendientes."
                  : "Todavía no hay movimientos registrados."
            }
            className="rounded-none border-0 border-t"
          />
        </section>
      )}

      {posConfigId != null && (
        <CreateMovementDialog
          open={createOpen}
          onOpenChange={setCreateOpen}
          posConfigId={posConfigId}
          storeName={selectedStore?.name}
          isVendedor={isVendedor}
        />
      )}
    </div>
  );
}
