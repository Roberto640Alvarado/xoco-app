"use client";

import { useMemo, useState } from "react";
import { Check, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export interface ProductPickerItem {
  id: number;
  name: string;
  /** Categoría de Odoo (ej. "Bombones"): arma los filtros y los grupos de la lista. */
  category: string;
  /** Dato corto a la derecha (ej. "Hay 12 u"). */
  detail?: string;
}

interface ProductPickerProps {
  items: ProductPickerItem[];
  value: number | undefined;
  onChange: (id: number) => void;
  isLoading?: boolean;
  /** Nombre del grupo para lectores de pantalla (ej. "Producto"). */
  ariaLabel: string;
  /** id del campo de búsqueda, para enlazarlo con su <Label>. */
  searchId?: string;
  invalid?: boolean;
  className?: string;
}

const ALL = "__all__";

function normalize(value: string): string {
  return value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
}

/**
 * Elegir un producto de un catálogo largo sin recorrerlo todo: buscador por
 * texto (sin importar tildes) + filtro por categoría en pastillas + lista
 * agrupada por categoría. Pensado para tienda (pantallas táctiles): cada fila
 * es un botón grande. La categoría elegida se combina con el texto.
 */
export function ProductPicker({ items, value, onChange, isLoading, ariaLabel, searchId, invalid, className }: ProductPickerProps) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>(ALL);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items) counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
    return [...counts.entries()].sort(([a], [b]) => a.localeCompare(b, "es")).map(([name, count]) => ({ name, count }));
  }, [items]);

  const groups = useMemo(() => {
    const term = normalize(search);
    const filtered = items
      .filter((item) => category === ALL || item.category === category)
      .filter((item) => !term || normalize(`${item.name} ${item.category}`).includes(term))
      .sort((a, b) => a.category.localeCompare(b.category, "es") || a.name.localeCompare(b.name, "es"));
    const byCategory = new Map<string, ProductPickerItem[]>();
    for (const item of filtered) byCategory.set(item.category, [...(byCategory.get(item.category) ?? []), item]);
    return [...byCategory.entries()];
  }, [items, search, category]);

  const selected = items.find((item) => item.id === value);
  const total = groups.reduce((sum, [, list]) => sum + list.length, 0);
  const filtering = search !== "" || category !== ALL;

  if (isLoading) {
    return (
      <div className={cn("flex flex-col gap-2", className)} aria-busy="true">
        <Skeleton className="h-9 w-full rounded-lg" />
        <div className="flex gap-1.5">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-7 w-20 shrink-0 rounded-full" />
          ))}
        </div>
        <Skeleton className="h-48 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className={cn("flex w-full min-w-0 flex-col gap-2", className)}>
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <Input
          id={searchId}
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") event.preventDefault();
            if (event.key === "Escape" && search) {
              event.preventDefault();
              event.stopPropagation();
              setSearch("");
            }
          }}
          placeholder="Buscar producto..."
          enterKeyHint="search"
          aria-invalid={invalid || undefined}
          className="pr-8 pl-8 [&::-webkit-search-cancel-button]:appearance-none"
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch("")}
            aria-label="Limpiar búsqueda"
            className="absolute top-1/2 right-1.5 inline-flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {categories.length > 1 && (
        <div role="group" aria-label="Filtrar por categoría" className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 [scrollbar-width:thin] sm:flex-wrap sm:overflow-visible">
          {[{ name: ALL, count: items.length }, ...categories].map((option) => {
            const active = category === option.name;
            return (
              <button
                key={option.name}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(option.name)}
                className={cn(
                  "inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full border px-3 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {option.name === ALL ? "Todas" : option.name}
                <span className={cn("tabular-nums", active ? "text-primary-foreground/80" : "text-muted-foreground/70")}>{option.count}</span>
              </button>
            );
          })}
        </div>
      )}

      <div
        role="radiogroup"
        aria-label={ariaLabel}
        className={cn("max-h-60 overflow-y-auto rounded-xl border bg-card", invalid ? "border-destructive" : "border-border")}
      >
        {total === 0 ? (
          <div className="flex flex-col items-center gap-2 px-4 py-6 text-center text-sm text-muted-foreground">
            <p>{items.length === 0 ? "No hay productos en esta tienda." : "Ningún producto coincide."}</p>
            {filtering && items.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setCategory(ALL);
                }}
                className="text-xs font-medium text-primary underline-offset-2 hover:underline"
              >
                Quitar filtros
              </button>
            )}
          </div>
        ) : (
          groups.map(([groupName, list]) => (
            <div key={groupName}>
              {category === ALL && (
                <p className="sticky top-0 z-10 border-b border-border bg-muted/95 px-3 py-1 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase backdrop-blur">
                  {groupName}
                </p>
              )}
              {list.map((item) => {
                const active = item.id === value;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => onChange(item.id)}
                    className={cn(
                      "flex w-full items-center gap-2 border-b border-border/60 px-3 py-2.5 text-left text-sm transition-colors last:border-b-0 focus-visible:bg-muted focus-visible:outline-none",
                      active ? "bg-primary/10 font-medium text-foreground" : "text-foreground hover:bg-muted/60",
                    )}
                  >
                    <span
                      className={cn(
                        "flex size-4 shrink-0 items-center justify-center rounded-full border",
                        active ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground/40",
                      )}
                      aria-hidden="true"
                    >
                      {active && <Check className="size-3" strokeWidth={3} />}
                    </span>
                    <span className="min-w-0 flex-1 truncate">{item.name}</span>
                    {item.detail && <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{item.detail}</span>}
                  </button>
                );
              })}
            </div>
          ))
        )}
      </div>

      <p className="text-xs text-muted-foreground" aria-live="polite">
        {selected ? (
          <>
            Elegiste <span className="font-medium text-foreground">{selected.name}</span> · {selected.category}
          </>
        ) : filtering ? (
          `${total} de ${items.length} productos`
        ) : (
          `${items.length} productos · filtra por categoría o escribe parte del nombre`
        )}
      </p>
    </div>
  );
}
