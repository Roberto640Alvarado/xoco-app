import { formatDateTime } from "@/lib/format";
import type { ExportSheet } from "@/lib/export-xlsx";
import { ROLE_LABEL, STATUS_LABEL, TYPE_LABEL } from "../components/movements-table";
import type { InventoryMovement } from "../types/inventory-movement.types";

/**
 * Hoja de Excel con los movimientos que se le pasan (los que quedan tras los
 * filtros de la tabla, de todas las páginas). La cantidad va con signo:
 * las entradas suman y lo demás resta, igual que en pantalla.
 */
export function movementsSheet(movements: InventoryMovement[], storeNames?: Map<number, string>): ExportSheet {
  return {
    name: "Movimientos",
    rows: movements.map((movement) => ({
      "Fecha y hora": formatDateTime(movement.occurredAt),
      ...(storeNames ? { Tienda: storeNames.get(movement.posConfigId) ?? `Tienda ${movement.posConfigId}` } : {}),
      Producto: movement.productName,
      Motivo: TYPE_LABEL[movement.type],
      Cantidad: movement.type === "ENTRADA" ? movement.quantity : -movement.quantity,
      Estado: STATUS_LABEL[movement.status],
      Nota: movement.note ?? "",
      "Registrado por": movement.registeredByEmail,
      Rol: ROLE_LABEL[movement.registeredByRole],
      "Confirmado / rechazado por": movement.resolvedByEmail ?? "",
      "Fecha de resolución": movement.resolvedAt ? formatDateTime(movement.resolvedAt) : "",
      "Motivo del rechazo": movement.rejectionReason ?? "",
    })),
  };
}
