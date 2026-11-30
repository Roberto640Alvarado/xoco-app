"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Copy, KeyRound, Loader2, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NoticeCard } from "@/design-system/components/notice-card";
import { apiClient } from "@/lib/api/client";
import { useCreateApiKey } from "../hooks/use-create-api-key";
import { createApiKeySchema, type CreateApiKeyFormValues } from "../schemas/create-api-key.schema";

const DEFAULT_VALUES: CreateApiKeyFormValues = { name: "", durationDays: "" };

interface CreateApiKeyModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function CopyField({ id, label, value }: { id: string; label: string; value: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="flex gap-2">
        <Input id={id} value={value} readOnly className="font-mono text-xs" onFocus={(event) => event.currentTarget.select()} />
        <Button type="button" variant="outline" onClick={handleCopy} aria-label={copied ? "Copiado" : `Copiar ${label.toLowerCase()}`}>
          {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
          {copied ? "Copiado" : "Copiar"}
        </Button>
      </div>
    </div>
  );
}

// Genera una llave de API. Tras crearla, el mismo modal la muestra una sola
// vez (la API solo guarda su hash) junto con la URL de la API, que es lo que
// se pega en el otro sistema (ej. ERP → Integraciones → Xoco-app).
export function CreateApiKeyModal({ open, onOpenChange }: CreateApiKeyModalProps) {
  const create = useCreateApiKey();
  const [wasOpen, setWasOpen] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateApiKeyFormValues>({
    resolver: zodResolver(createApiKeySchema),
    defaultValues: DEFAULT_VALUES,
  });

  if (open && !wasOpen) {
    setWasOpen(true);
    reset(DEFAULT_VALUES);
    create.reset();
  } else if (!open && wasOpen) {
    setWasOpen(false);
  }

  function onSubmit(values: CreateApiKeyFormValues) {
    create.mutate({
      name: values.name,
      durationDays: values.durationDays ? Number(values.durationDays) : undefined,
    });
  }

  const created = create.data;
  const apiUrl = apiClient.defaults.baseURL ?? "";

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onOpenChange(false)}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <KeyRound className="size-5" aria-hidden="true" />
            </span>
            <div className="pt-0.5">
              <DialogTitle className="text-lg font-bold text-foreground">
                {created ? "Llave generada" : "Generar llave de API"}
              </DialogTitle>
              <DialogDescription className="pt-1 leading-relaxed">
                {created
                  ? "Pégala en el otro sistema junto con la URL de la API."
                  : "Da acceso total a la API, con tus mismos permisos de Admin."}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {created ? (
          <div className="flex flex-col gap-4">
            <NoticeCard
              tone="warning"
              icon={TriangleAlert}
              title="Cópiala ahora"
              description="Por seguridad no se vuelve a mostrar. Si la pierdes, revócala y genera otra."
            />
            <CopyField id="created-api-key" label="Llave de API" value={created.apiKey} />
            {apiUrl && <CopyField id="api-url" label="URL de la API" value={apiUrl} />}
            <p className="text-xs text-muted-foreground">
              El otro sistema la manda en el header <span className="font-mono">X-API-Key</span>.
            </p>
            <DialogFooter>
              <Button type="button" onClick={() => onOpenChange(false)}>
                Listo, ya la copié
              </Button>
            </DialogFooter>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
            {create.error?.message && (
              <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {create.error.message}
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="api-key-name">Nombre</Label>
              <Controller
                control={control}
                name="name"
                render={({ field }) => <Input {...field} id="api-key-name" autoComplete="off" placeholder="ERP Xocolatísimo" />}
              />
              {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="api-key-duration">Duración en días (opcional)</Label>
              <Controller
                control={control}
                name="durationDays"
                render={({ field }) => (
                  <Input {...field} id="api-key-duration" inputMode="numeric" placeholder="Sin vencimiento" />
                )}
              />
              {errors.durationDays ? (
                <p className="text-xs text-destructive">{errors.durationDays.message}</p>
              ) : (
                <p className="text-xs text-muted-foreground">Déjalo vacío para que no venza. Puedes revocarla cuando quieras.</p>
              )}
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={create.isPending}>
                Cancelar
              </Button>
              <Button type="submit" disabled={create.isPending}>
                {create.isPending ? (
                  <>
                    <Loader2 className="animate-spin" aria-hidden="true" />
                    Generando...
                  </>
                ) : (
                  "Generar llave"
                )}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
