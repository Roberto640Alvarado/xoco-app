"use client";

import { useMemo, useState } from "react";
import { Check, ChevronDown, Package, Search, X } from "lucide-react";
import { cn } from "cn";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export interface ProductFilterOption {
  id: number;
  name: string;
  /** Agrupa la lista (ej. "Tabletas"). */
  category?: string;
}

interface ProductFilterSelectProps {
  options: ProductFilterOption[];
  /** undefined = todos los productos. */
  value: number | undefined;
  onChange: (id: number | undefined) => void;
  allLabel?: string;
  className?: string;
}

function normalize(value: string): string {
  return value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
}

/**
 * Filtro por producto para catálogos largos con nombres largos: el botón
 * muestra el nombre recortado (completo en el title) y la lista se abre más
 * ancha que el botón, con buscador (sin importar tildes), agrupada por
 * categoría y con los nombres completos en varias líneas.
 */
export function ProductFilterSelect({ options, value, onChange, allLabel = "Todos los productos", className }: ProductFilterSelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const selected = options.find((option) => option.id === value);

  const groups = useMemo(() => {
    const term = normalize(search);
    const map = new Map<string, ProductFilterOption[]>();
    for (const option of options) {
      if (term && !normalize(`${option.name} ${option.category ?? ""}`).includes(term)) continue;
      const key = option.category ?? "";
      map.set(key, [...(map.get(key) ?? []), option]);
    }
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b, "es"));
  }, [options, search]);
  const total = groups.reduce((sum, [, list]) => sum + list.length, 0);

  function choose(id: number | undefined) {
    onChange(id);
    setOpen(false);
    setSearch("");
  }

  const rowClass =
    "flex w-full items-start gap-2 rounded-md px-2 py-1.5 text-left text-sm text-foreground hover:bg-muted focus-visible:bg-muted focus-visible:outline-none";

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setSearch("");
      }}
    >
      <PopoverTrigger
        aria-label={`Producto: ${selected?.name ?? allLabel}`}
        title={selected?.name}
        className={cn(
          "flex h-9 w-full items-center gap-2 rounded-md border border-input bg-transparent pr-2 pl-2.5 text-sm shadow-xs transition-[color,box-shadow] outline-none hover:bg-muted/40 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30 dark:hover:bg-input/50 sm:w-[240px]",
          className,
        )}
      >
        <Package className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate text-left">{selected?.name ?? allLabel}</span>
        <ChevronDown className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      </PopoverTrigger>
      <PopoverContent align="end" className="flex w-[min(26rem,calc(100vw-2rem))] flex-col gap-2 p-2">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            type="search"
            autoFocus
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar producto..."
            aria-label="Buscar producto"
            className="h-8 pr-8 pl-8 text-sm [&::-webkit-search-cancel-button]:appearance-none"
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
        <div role="listbox" aria-label="Productos" className="max-h-80 overflow-y-auto">
          {!search && (
            <button type="button" role="option" aria-selected={value === undefined} onClick={() => choose(undefined)} className={rowClass}>
              <span className="min-w-0 flex-1 font-medium">{allLabel}</span>
              {value === undefined && <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />}
            </button>
          )}
          {total === 0 ? (
            <p className="px-2 py-6 text-center text-sm text-muted-foreground">Ningún producto coincide.</p>
          ) : (
            groups.map(([category, list]) => (
              <div key={category || "sin-categoria"} role="group" aria-label={category || undefined}>
                {category && (
                  <p className="sticky top-0 z-10 bg-popover/95 px-2 pt-2 pb-1 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase backdrop-blur">
                    {category}
                  </p>
                )}
                {list.map((option) => {
                  const active = option.id === value;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="option"
                      aria-selected={active}
                      onClick={() => choose(option.id)}
                      className={cn(rowClass, active && "bg-primary/10 font-medium")}
                    >
                      <span className="min-w-0 flex-1 break-words">{option.name}</span>
                      {active && <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
