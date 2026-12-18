"use client";

import { useMemo, useState } from "react";
import { parseAsInteger, useQueryState } from "nuqs";
import { Warehouse } from "lucide-react";
import { SectionCard } from "@/design-system/components/section-card";
import { StoreSelect } from "@/components/filters/store-select";
import { ExportExcelButton } from "@/components/ui/export-excel-button";
import { useStores } from "@/features/sales/hooks/use-stores";
import { useVendedorStoreFilter } from "@/features/sales/hooks/use-vendedor-store-filter";
import { useAuthStore } from "@/store/auth-store";
import { formatDateTime } from "@/lib/format";
import { useInventoryItems } from "../hooks/use-inventory-items";
import { InventoryTable } from "./inventory-table";
import { InventoryKpis } from "./inventory-kpis";
import { InventoryGuideBar } from "@/features/inventory-guide/components/inventory-guide-bar";
import type { InventoryItem } from "../types/inventory.types";

// Inventario inicial por tienda (primer tramo — ver plan-history):
// captura centralizada de Finanzas del conteo físico de cada producto del
// catálogo de Odoo. A diferencia del resto del dashboard no existe "todas
// las tiendas" con sentido acá — el StoreSelect oculta esa opción y se
// autoselecciona la primera tienda activa. El catálogo carga automático
// al elegir tienda (como el resto del dashboard).
export function InventoryView() {
  const { data: stores, isLoading: storesLoading } = useStores();
  // Vendedor: solo lectura y forzado a su propia tienda (ver InventoryTable
  // readOnly + StoreSelect lockedToSingleStore); Admin/Finanzas capturan.
  const { isVendedor, defaultPosConfigId } = useVendedorStoreFilter();
  // Planta (despacho) mira el stock de cualquier tienda para saber qué
  // mandar, en solo lectura. Desde una solicitud llega con ?tienda=<id>.
  const isPlanta = useAuthStore((state) => state.user?.role === "PLANTA");
  const readOnly = isVendedor || isPlanta;
  const [storeParam] = useQueryState("tienda", parseAsInteger);
  const [posConfigId, setPosConfigId] = useState<number | undefined>(defaultPosConfigId ?? storeParam ?? undefined);

  // Autoselección de la primera tienda (Admin/Finanzas; el Vendedor ya
  // arranca en la suya) — ajuste de estado durante el render (mismo
  // criterio que el resto del proyecto), no un useEffect.
  if (posConfigId === undefined && !isVendedor && stores && stores.length > 0) {
    setPosConfigId(stores[0].id);
  }

  const inventory = useInventoryItems(posConfigId);
  // Por categoría y, dentro de cada una, por nombre: así los productos de
  // una misma categoría quedan juntos, como en el formato de envío.
  const items = useMemo(
    () =>
      [...(inventory.data ?? [])].sort(
        (a, b) => a.categoryName.localeCompare(b.categoryName, "es") || a.productName.localeCompare(b.productName, "es"),
      ),
    [inventory.data],
  );
  const selectedStore = stores?.find((store) => store.id === posConfigId);
  // Lo que queda tras la búsqueda y los filtros de la tabla; null = la tabla
  // aún no reportó (exporta todo).
  const [filteredItems, setFilteredItems] = useState<InventoryItem[] | null>(null);
  const exportItems = filteredItems ?? items;

  return (
    <div className="flex flex-col gap-4">
      <SectionCard
        icon={Warehouse}
        title="Conteo"
        singleLineControls
        className="sm:flex-col sm:items-stretch xl:flex-row xl:items-center"
        description={
          isVendedor
            ? "Existencia de tu tienda por categoría, solo lectura."
            : isPlanta
              ? "Mira cuánto tiene cada tienda antes de despachar. Solo lectura."
              : "Actualiza el inventario real de cada tienda, por categoría."
        }
      >
        <StoreSelect
          stores={stores}
          isLoading={storesLoading}
          value={posConfigId}
          onChange={setPosConfigId}
          hideAllStoresOption
          lockedToSingleStore={isVendedor}
          tourId="inv-store"
        />
        <ExportExcelButton
          tourId="inv-export"
          filename={`inventario${selectedStore ? `-${selectedStore.name}` : ""}`}
          disabled={inventory.isLoading || exportItems.length === 0}
          sheets={() => [
            {
              name: "Inventario",
              rows: exportItems.map((item) => ({
                Categoría: item.categoryName,
                Producto: item.productName,
                Unidad: item.unit === "kg" ? "Kg" : "Unidad",
                "Existencia estimada": item.estimatedQuantity != null ? Math.round(item.estimatedQuantity * 1000) / 1000 : "",
                "Último conteo": item.quantity ?? "Sin contar",
                "Fecha del conteo": item.countedAt ? formatDateTime(item.countedAt) : "",
                "Guardado por": item.updatedByEmail ?? "",
              })),
            },
          ]}
        />
        <InventoryGuideBar variant="inline" />
      </SectionCard>

      {posConfigId === undefined ? (
        <div className="flex h-40 items-center justify-center rounded-2xl border border-border bg-card text-sm text-muted-foreground shadow-xs">
          {storesLoading ? "Cargando tiendas..." : "Selecciona una tienda para ver su inventario."}
        </div>
      ) : (
        <>
        <InventoryKpis items={items} isLoading={inventory.isLoading} isError={inventory.isError} />
        <InventoryTable
          posConfigId={posConfigId}
          storeName={selectedStore?.name}
          items={items}
          isLoading={inventory.isLoading}
          isError={inventory.isError}
          errorMessage={inventory.error?.message}
          readOnly={readOnly}
          onFilteredItemsChange={setFilteredItems}
        />
        </>
      )}
    </div>
  );
}
