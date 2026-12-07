/**
 * "Todas las tiendas" en la Pizarra: un solo informe (texto y secciones) que
 * al publicarse se manda a cada tienda con sus propios números. La API lo
 * guarda como la tienda 0.
 */
export const ALL_STORES_ID = 0;
export const ALL_STORES_NAME = "Todas las tiendas";

export function isAllStores(posConfigId: number | null | undefined): boolean {
  return posConfigId === ALL_STORES_ID;
}
