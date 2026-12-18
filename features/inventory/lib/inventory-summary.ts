import type { InventoryItem } from "../types/inventory.types";

export interface InventorySummary {
  /** Productos que llevan existencia (sin los que van por receta). */
  countable: number;
  counted: number;
  neverCounted: number;
  recipes: number;
  categories: number;
  /** El conteo más reciente de la tienda y quién lo guardó. */
  lastCount: { at: string; by: string | null } | null;
}

/** Resumen del conteo de una tienda para las tarjetas de Conteo. */
export function summarizeInventory(items: InventoryItem[]): InventorySummary {
  let counted = 0;
  let recipes = 0;
  let lastCount: InventorySummary["lastCount"] = null;
  const categories = new Set<string>();

  for (const item of items) {
    categories.add(item.categoryName);
    if (item.recipe) {
      recipes += 1;
      continue;
    }
    if (item.quantity == null) continue;
    counted += 1;
    const at = item.countedAt ?? item.updatedAt;
    if (at && (!lastCount || at > lastCount.at)) lastCount = { at, by: item.updatedByEmail };
  }

  const countable = items.length - recipes;
  return { countable, counted, neverCounted: countable - counted, recipes, categories: categories.size, lastCount };
}
