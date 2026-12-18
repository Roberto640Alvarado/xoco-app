"use client";

import { useState } from "react";
import { CalendarDays, Check, ChevronDown, ChevronLeft, GitCompareArrows } from "lucide-react";
import { cn } from "cn";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  COMPARE_PRESETS,
  compareDateFor,
  compareDateHint,
  compareText,
  shiftIso,
  storeToday,
  type CompareChoice,
} from "../lib/today-compare";

interface CompareFilterProps {
  value: CompareChoice;
  onChange: (next: CompareChoice) => void;
  /** Para lectores de pantalla: "Comparar ventas de hoy contra". */
  ariaLabel: string;
}

function isoToDate(iso: string): Date {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function dateToIso(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

/**
 * Contra qué día comparar hoy (siempre hasta la misma hora): opciones rápidas
 * con su fecha debajo (Semana pasada, Ayer, Mes anterior, Año pasado) u
 * "Otro día" con calendario. El botón muestra la opción y su fecha.
 */
export function CompareFilter({ value, onChange, ariaLabel }: CompareFilterProps) {
  const [open, setOpen] = useState(false);
  const [picking, setPicking] = useState(false);
  const today = storeToday();
  const yesterday = shiftIso(today, -1);
  const current = compareDateFor(today, value);
  const label = value.compare === "fecha" ? "Otro día" : (COMPARE_PRESETS.find((preset) => preset.value === value.compare)?.label ?? "Semana pasada");

  function choose(next: CompareChoice) {
    onChange(next);
    setOpen(false);
    setPicking(false);
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) setPicking(value.compare === "fecha");
      }}
    >
      <PopoverTrigger
        aria-label={`${ariaLabel}: ${compareText(value.compare, current).short}`}
        className="inline-flex h-8 items-center gap-2 rounded-lg border border-border bg-card px-2.5 text-sm shadow-xs transition-colors outline-none hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <GitCompareArrows className="size-4 text-muted-foreground" aria-hidden="true" />
        <span className="text-muted-foreground">vs</span>
        <span className="font-medium text-foreground">{label}</span>
        {current && <span className="hidden text-xs text-muted-foreground sm:inline">· {compareDateHint(current, today)}</span>}
        <ChevronDown className="size-4 text-muted-foreground" aria-hidden="true" />
      </PopoverTrigger>
      <PopoverContent align="end" className="w-auto p-0">
        {picking ? (
          <div className="flex flex-col">
            <div className="flex items-center gap-1 border-b border-border px-2 py-1.5">
              <button
                type="button"
                onClick={() => setPicking(false)}
                className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
                aria-label="Volver a las opciones"
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
              </button>
              <p className="text-sm font-medium text-foreground">Elige el día para comparar</p>
            </div>
            <Calendar
              mode="single"
              numberOfMonths={1}
              defaultMonth={isoToDate(value.compare === "fecha" && value.date ? value.date : yesterday)}
              selected={value.compare === "fecha" && value.date ? isoToDate(value.date) : undefined}
              onSelect={(day) => day && choose({ compare: "fecha", date: dateToIso(day) })}
              disabled={{ after: isoToDate(yesterday) }}
            />
            <p className="border-t border-border px-3 py-2 text-xs text-muted-foreground">Se compara hasta la misma hora de hoy.</p>
          </div>
        ) : (
          <div className="flex w-64 flex-col p-1.5" role="listbox" aria-label={ariaLabel}>
            <p className="px-2 pt-1 pb-1.5 text-xs font-medium text-muted-foreground">Comparar contra</p>
            {COMPARE_PRESETS.map((preset) => {
              const active = value.compare === preset.value;
              return (
                <button
                  key={preset.value}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => choose({ compare: preset.value })}
                  className={cn(
                    "flex items-center justify-between gap-3 rounded-md px-2 py-2 text-left transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none",
                    active && "bg-muted/70",
                  )}
                >
                  <span className="flex flex-col">
                    <span className="text-sm font-medium text-foreground">{preset.label}</span>
                    <span className="text-xs text-muted-foreground capitalize">{compareDateHint(compareDateFor(today, { compare: preset.value }), today)}</span>
                  </span>
                  {active && <Check className="size-4 shrink-0 text-primary" aria-hidden="true" />}
                </button>
              );
            })}
            <div className="my-1 h-px bg-border" />
            <button
              type="button"
              role="option"
              aria-selected={value.compare === "fecha"}
              onClick={() => setPicking(true)}
              className={cn(
                "flex items-center justify-between gap-3 rounded-md px-2 py-2 text-left transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none",
                value.compare === "fecha" && "bg-muted/70",
              )}
            >
              <span className="flex items-center gap-2">
                <CalendarDays className="size-4 text-muted-foreground" aria-hidden="true" />
                <span className="flex flex-col">
                  <span className="text-sm font-medium text-foreground">Otro día…</span>
                  <span className="text-xs text-muted-foreground capitalize">
                    {value.compare === "fecha" && value.date ? compareDateHint(value.date, today) : "Elige en el calendario"}
                  </span>
                </span>
              </span>
              {value.compare === "fecha" && <Check className="size-4 shrink-0 text-primary" aria-hidden="true" />}
            </button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
