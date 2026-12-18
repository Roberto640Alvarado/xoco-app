"use client";

import { CalendarClock, CircleDashed, ClipboardCheck, Package } from "lucide-react";
import { KpiCard } from "@/design-system/components/kpi-card";
import { formatInteger } from "@/lib/format";
import { summarizeInventory } from "../lib/inventory-summary";
import type { InventoryItem } from "../types/inventory.types";

interface InventoryKpisProps {
  items: InventoryItem[];
  isLoading: boolean;
  isError: boolean;
}

const dayFormatter = new Intl.DateTimeFormat("es-SV", { day: "numeric", month: "short" });
const timeFormatter = new Intl.DateTimeFormat("es-SV", { hour: "numeric", minute: "2-digit" });

/** Cómo va el conteo de la tienda: cuántos productos hay, cuántos ya se contaron y cuándo fue el último. */
export function InventoryKpis({ items, isLoading, isError }: InventoryKpisProps) {
  const summary = summarizeInventory(items);
  const coverage = summary.countable > 0 ? Math.round((summary.counted / summary.countable) * 100) : 0;
  const last = summary.lastCount;
  const lastDate = last ? new Date(last.at) : null;
  const who = last?.by?.split("@")[0];

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <KpiCard
        label="Productos"
        icon={Package}
        value={formatInteger(summary.countable)}
        footnote={`${summary.categories} ${summary.categories === 1 ? "categoría" : "categorías"}${summary.recipes > 0 ? ` · ${summary.recipes} por receta` : ""}`}
        isLoading={isLoading}
        isError={isError}
      />
      <KpiCard
        label="Contados"
        icon={ClipboardCheck}
        value={formatInteger(summary.counted)}
        footnote={`${coverage}% del catálogo`}
        tone={summary.countable > 0 && summary.counted === summary.countable ? "up" : "muted"}
        isLoading={isLoading}
        isError={isError}
      />
      <KpiCard
        label="Sin contar"
        icon={CircleDashed}
        value={formatInteger(summary.neverCounted)}
        footnote={summary.neverCounted > 0 ? "Sin existencia estimada todavía" : "Todo el catálogo tiene conteo"}
        tone={summary.neverCounted > 0 ? "down" : "up"}
        isLoading={isLoading}
        isError={isError}
      />
      <KpiCard
        label="Último conteo"
        icon={CalendarClock}
        value={lastDate ? dayFormatter.format(lastDate) : "—"}
        footnote={lastDate ? `${timeFormatter.format(lastDate)}${who ? ` · ${who}` : ""}` : "Esta tienda aún no se ha contado"}
        isLoading={isLoading}
        isError={isError}
      />
    </div>
  );
}
