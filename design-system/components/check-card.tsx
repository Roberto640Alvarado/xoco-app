"use client";

import { useId, type ReactNode } from "react";
import { Check, ChevronDown, Minus, type LucideIcon } from "lucide-react";
import { cn } from "cn";

export type CheckState = boolean | "mixed";

/** Cuadrito de check (solo visual): marcado, vacío o a medias ("mixed"). */
export function CheckBoxMark({ checked, className }: { checked: CheckState; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-5 shrink-0 items-center justify-center rounded-md border-2 transition-colors",
        checked ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card",
        className,
      )}
    >
      {checked === "mixed" ? <Minus className="size-3.5" strokeWidth={3} /> : checked ? <Check className="size-3.5" strokeWidth={3} /> : null}
    </span>
  );
}

interface CheckAllProps {
  checked: CheckState;
  onChange: (next: boolean) => void;
  label: string;
  className?: string;
}

/** "Seleccionar todo": marca o desmarca todas las opciones de una lista. */
export function CheckAll({ checked, onChange, label, className }: CheckAllProps) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={() => onChange(checked !== true)}
      className={cn(
        "flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      <CheckBoxMark checked={checked} />
      {label}
    </button>
  );
}

interface CheckSectionProps {
  /** Se agrega (marcada) o no. */
  checked: boolean;
  onCheckedChange: (next: boolean) => void;
  /** Desplegada (se ve el contenido) o enrollada. */
  open: boolean;
  onOpenChange: (next: boolean) => void;
  title: string;
  description?: string;
  icon?: LucideIcon;
  /** Texto del check: [sin marcar, marcada]. */
  checkLabels?: [string, string];
  children: ReactNode;
  className?: string;
}

/**
 * Sección que se puede agregar (check) y enrollar (flecha), como un acordeón
 * con casilla. Encabezado: flecha + ícono + título a la izquierda (clic para
 * enrollar o desplegar) y a la derecha la pastilla "Agregar" / "Agregada".
 * Marcada lleva borde de marca; sin marcar, el contenido se ve apagado. La
 * usa la Pizarra para elegir qué secciones de números van al informe.
 */
export function CheckSection({ checked, onCheckedChange, open, onOpenChange, title, description, icon: Icon, checkLabels = ["Agregar", "Agregada"], children, className }: CheckSectionProps) {
  const bodyId = useId();
  return (
    <section aria-label={title} className={cn("overflow-hidden rounded-2xl border-2 bg-card transition-colors", checked ? "border-primary/50" : "border-border", className)}>
      <header className="flex items-center gap-2 p-2 pr-3 sm:gap-3">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={() => onOpenChange(!open)}
          className="flex min-w-0 flex-1 items-center gap-3 rounded-xl p-2 text-left transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ChevronDown className={cn("size-4 shrink-0 text-muted-foreground transition-transform duration-200", !open && "-rotate-90")} aria-hidden="true" />
          {Icon && (
            <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-xl transition-colors", checked ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground")}>
              <Icon className="size-4" aria-hidden="true" />
            </span>
          )}
          <span className="min-w-0">
            <span className="block text-sm font-semibold text-foreground">{title}</span>
            {description && <span className="block text-xs leading-snug text-muted-foreground">{description}</span>}
          </span>
          <span className="sr-only">{open ? "(enrollar)" : "(desplegar)"}</span>
        </button>
        <button
          type="button"
          role="checkbox"
          aria-checked={checked}
          aria-label={`${checked ? checkLabels[1] : checkLabels[0]}: ${title}`}
          onClick={() => onCheckedChange(!checked)}
          className={cn(
            "flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            checked ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground hover:bg-muted/60",
          )}
        >
          <CheckBoxMark checked={checked} className={cn("size-4 border", checked && "border-primary-foreground/60")} />
          {checked ? checkLabels[1] : checkLabels[0]}
        </button>
      </header>
      {open && (
        <div id={bodyId} className={cn("@container border-t border-border p-4 transition-opacity", !checked && "opacity-55")}>
          {children}
        </div>
      )}
    </section>
  );
}
