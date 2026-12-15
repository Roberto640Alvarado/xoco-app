"use client";

import { useState, type ReactNode } from "react";
import {
  CalendarDays,
  Check,
  History,
  KeyRound,
  Layers,
  RotateCcw,
  Users,
} from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { AiUsageScope } from "../types/ai-admin.types";
import type { AiProviderKey } from "../types/ai-chat.types";
import { ProviderIcon } from "./provider-icon";

export type UsagePreset = "hoy" | "7d" | "mes" | "mes-pasado";
export const ALL_USERS = "todos";

export interface UsageFilterValues {
  preset: UsagePreset;
  provider: "todas" | AiProviderKey;
  scope: AiUsageScope;
  userId: string;
}

export const DEFAULT_USAGE_FILTERS: UsageFilterValues = {
  preset: "mes",
  provider: "todas",
  scope: "actual",
  userId: ALL_USERS,
};

export const PRESET_LABEL: Record<UsagePreset, string> = {
  hoy: "Hoy",
  "7d": "Últimos 7 días",
  mes: "Este mes",
  "mes-pasado": "Mes pasado",
};
export const SCOPE_LABEL: Record<AiUsageScope, string> = {
  actual: "Llave actual",
  todo: "Todo el historial",
};

interface Option<T extends string> {
  value: T;
  label: string;
  description?: string;
  icon?: ReactNode;
}

function OptionGrid<T extends string>({
  label,
  icon,
  options,
  value,
  onChange,
  columns,
}: {
  label: string;
  icon: ReactNode;
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  columns: string;
}) {
  return (
    <fieldset className="flex flex-col gap-2.5">
      <legend className="mb-2.5 flex items-center gap-2 text-sm font-semibold text-foreground">
        <span className="flex size-6 items-center justify-center rounded-md bg-muted text-muted-foreground">
          {icon}
        </span>
        {label}
      </legend>
      <div
        role="radiogroup"
        aria-label={label}
        className={cn("grid gap-2", columns)}
      >
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(option.value)}
              className={cn(
                "relative flex min-h-11 items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                selected
                  ? "border-foreground bg-foreground/[0.03] font-medium text-foreground shadow-xs"
                  : "border-border text-muted-foreground hover:border-foreground/25 hover:text-foreground",
              )}
            >
              {option.icon}
              <span className="flex min-w-0 flex-col">
                <span>{option.label}</span>
                {option.description && (
                  <span className="text-xs font-normal text-muted-foreground">
                    {option.description}
                  </span>
                )}
              </span>
              {selected && (
                <span
                  className="ml-auto flex size-5 shrink-0 items-center justify-center rounded-full bg-foreground text-background"
                  aria-hidden="true"
                >
                  <Check className="size-3" strokeWidth={3} />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

interface AiUsageFiltersDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  value: UsageFilterValues;
  onApply: (value: UsageFilterValues) => void;
  users: { userId: string; userName: string | null; userEmail: string }[];
  providers: { key: AiProviderKey; label: string; color: string }[];
}

/**
 * Filtros de Gasto de IA en un modal: período, IA, llaves y usuario. Los
 * cambios se aplican con "Aplicar" (así no recarga con cada toque).
 */
export function AiUsageFiltersDialog({
  open,
  onOpenChange,
  ...props
}: AiUsageFiltersDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[92dvh] w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-xl">
        {/* Se crea al abrir: parte siempre de los filtros aplicados. */}
        {open && <FiltersForm {...props} onClose={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  );
}

function FiltersForm({
  value,
  onApply,
  users,
  providers,
  onClose,
}: Omit<AiUsageFiltersDialogProps, "open" | "onOpenChange"> & {
  onClose: () => void;
}) {
  const [draft, setDraft] = useState<UsageFilterValues>(value);
  const set =
    <K extends keyof UsageFilterValues>(key: K) =>
    (next: UsageFilterValues[K]) =>
      setDraft((current) => ({ ...current, [key]: next }));
  const userLabel = (id: string) => {
    const user = users.find((item) => item.userId === id);
    return user ? (user.userName ?? user.userEmail) : "Todos los usuarios";
  };

  return (
    <>
      <div className="border-b border-border px-5 pb-4 pt-5 pr-14">
        <DialogTitle className="text-lg font-semibold text-foreground">
          Filtros
        </DialogTitle>
        <DialogDescription className="mt-0.5 text-sm text-muted-foreground">
          Elige qué gasto quieres ver.
        </DialogDescription>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-5 py-5">
        <OptionGrid
          label="Período"
          icon={<CalendarDays className="size-3.5" aria-hidden="true" />}
          columns="grid-cols-2"
          value={draft.preset}
          onChange={set("preset")}
          options={(Object.keys(PRESET_LABEL) as UsagePreset[]).map(
            (preset) => ({ value: preset, label: PRESET_LABEL[preset] }),
          )}
        />

        <OptionGrid
          label="Inteligencia artificial"
          icon={<Layers className="size-3.5" aria-hidden="true" />}
          columns="grid-cols-1 sm:grid-cols-3"
          value={draft.provider}
          onChange={set("provider")}
          options={[
            { value: "todas", label: "Todas" },
            ...providers.map((item) => ({
              value: item.key,
              label: item.label,
              icon: (
                <span style={{ color: item.color }}>
                  <ProviderIcon provider={item.key} className="size-4" />
                </span>
              ),
            })),
          ]}
        />

        <OptionGrid
          label="Llaves"
          icon={<KeyRound className="size-3.5" aria-hidden="true" />}
          columns="grid-cols-1 sm:grid-cols-2"
          value={draft.scope}
          onChange={set("scope")}
          options={[
            {
              value: "actual",
              label: SCOPE_LABEL.actual,
              description: "Desde el último cambio de llave",
              icon: <KeyRound className="size-4 shrink-0" aria-hidden="true" />,
            },
            {
              value: "todo",
              label: SCOPE_LABEL.todo,
              description: "Incluye llaves anteriores",
              icon: <History className="size-4 shrink-0" aria-hidden="true" />,
            },
          ]}
        />

        <fieldset className="flex flex-col gap-2.5">
          <legend className="mb-2.5 flex items-center gap-2 text-sm font-semibold text-foreground">
            <span className="flex size-6 items-center justify-center rounded-md bg-muted text-muted-foreground">
              <Users className="size-3.5" aria-hidden="true" />
            </span>
            Usuario
          </legend>
          <Select
            value={draft.userId}
            onValueChange={(next) => set("userId")(String(next ?? ALL_USERS))}
          >
            <SelectTrigger className="h-11 w-full" aria-label="Usuario">
              <SelectValue>
                {(raw: string) =>
                  !raw || raw === ALL_USERS
                    ? "Todos los usuarios"
                    : userLabel(raw)
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_USERS}>Todos los usuarios</SelectItem>
              {users.map((user) => (
                <SelectItem key={user.userId} value={user.userId}>
                  {user.userName ?? user.userEmail}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </fieldset>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-border bg-muted/30 px-5 py-3.5">
        <Button
          type="button"
          variant="ghost"
          onClick={() => setDraft(DEFAULT_USAGE_FILTERS)}
        >
          <RotateCcw className="size-4" aria-hidden="true" />
          Limpiar
        </Button>
        <div className="flex gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            type="button"
            onClick={() => {
              onApply(draft);
              onClose();
            }}
          >
            Aplicar filtros
          </Button>
        </div>
      </div>
    </>
  );
}
