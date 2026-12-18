import { formatLongDate } from "@/lib/format";

/** Dinero a 2 decimales (sin residuos de punto flotante en el Excel). */
export function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/** Kg a 3 decimales (gramos). */
export function round3(value: number): number {
  return Math.round(value * 1000) / 1000;
}

/** Parte de un total en % con 1 decimal; "" si el total es 0. */
export function sharePct(part: number, total: number): number | "" {
  return total > 0 ? Math.round((part / total) * 1000) / 10 : "";
}

/** Cambio de B a A en % con 1 decimal; "Nuevo" si B fue 0 y A no; "" si ambos 0. */
export function changePct(a: number, b: number): number | string {
  if (b === 0) return a === 0 ? "" : "Nuevo";
  return Math.round(((a - b) / b) * 1000) / 10;
}

/** "1 de diciembre de 2026 – 18 de diciembre de 2026" (o un solo día). */
export function formatRange(dateFrom: string, dateTo: string): string {
  return dateFrom === dateTo ? formatLongDate(dateFrom) : `${formatLongDate(dateFrom)} – ${formatLongDate(dateTo)}`;
}

/** Filas de la hoja "Resumen": cada dato en una fila (Dato | Valor). */
export function infoRows(entries: Array<[string, string | number]>): Array<Record<string, string | number>> {
  return entries.map(([label, value]) => ({ Dato: label, Valor: value }));
}

/** "Todas las tiendas" o el nombre de la tienda elegida. */
export function storeLabel(posConfigId: number | undefined, stores: { id: number; name: string }[] | undefined): string {
  if (posConfigId == null) return "Todas las tiendas";
  return stores?.find((store) => store.id === posConfigId)?.name ?? `Tienda ${posConfigId}`;
}

/** Nombre de archivo sin acentos ni espacios: "Sucursal Escalón" -> "sucursal-escalon". */
export function fileSlug(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Una fracción de la API (0.753) como % con 1 decimal (75.3); "" si no hay dato. */
export function pctOf(fraction: number | null | undefined): number | "" {
  return fraction == null ? "" : Math.round(fraction * 1000) / 10;
}

/** Dinero redondeado o "" si no hay dato (metas sin configurar, etc.). */
export function money(value: number | null | undefined): number | "" {
  return value == null ? "" : round2(value);
}
