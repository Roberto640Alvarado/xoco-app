"use client";

import { History, KeyRound, Server } from "lucide-react";
import { cn } from "cn";
import { Skeleton } from "@/components/ui/skeleton";
import { InfoBadge } from "@/design-system/components/info-badge";
import { formatInteger } from "@/lib/format";
import type { AiKeyPeriod } from "../types/ai-admin.types";
import type { AiProviderKey } from "../types/ai-chat.types";
import { ProviderIcon } from "./provider-icon";

const DATE = new Intl.DateTimeFormat("es-SV", { day: "numeric", month: "short", year: "numeric", timeZone: "America/El_Salvador" });
const DATE_TIME = new Intl.DateTimeFormat("es-SV", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "America/El_Salvador" });

interface AiKeyHistoryProps {
  periods: AiKeyPeriod[] | undefined;
  loading: boolean;
  providers: { key: AiProviderKey; label: string; color: string }[];
  formatUsd: (value: number) => string;
}

function periodName(period: AiKeyPeriod): { title: string; last4: string | null; icon: typeof KeyRound } {
  if (period.last4) return { title: "Llave", last4: period.last4, icon: KeyRound };
  if (period.from) return { title: "Llave del servidor", last4: null, icon: Server };
  if (period.to) return { title: "Llaves anteriores", last4: null, icon: History };
  return { title: "Sin llave registrada", last4: null, icon: History };
}

function periodRange(period: AiKeyPeriod): string {
  if (period.current && period.from) return `En uso desde el ${DATE_TIME.format(new Date(period.from))}`;
  if (period.from && period.to) return `${DATE.format(new Date(period.from))} – ${DATE.format(new Date(period.to))}`;
  if (period.to) return `Hasta el ${DATE_TIME.format(new Date(period.to))}`;
  return "Consultas hechas antes de guardar una llave en el panel";
}

/**
 * Historial de llaves: cuánto se gastó con cada llave de cada IA (la que está
 * en uso y las anteriores), de todo el tiempo. Al cambiar una llave, su gasto
 * queda aquí aunque el contador de la pantalla empiece de cero.
 */
export function AiKeyHistory({ periods, loading, providers, formatUsd }: AiKeyHistoryProps) {

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <History className="size-4 text-muted-foreground" aria-hidden="true" />
          Historial de llaves
        </h2>
        <span className="text-xs text-muted-foreground">Gasto de todo el tiempo por llave</span>
      </div>

      {loading && (
        <div className="grid gap-3 md:grid-cols-2">
          <Skeleton className="h-32 rounded-xl" />
          <Skeleton className="h-32 rounded-xl" />
        </div>
      )}

      {!loading && (
        <div className="grid gap-3 md:grid-cols-2">
          {providers.map((provider) => {
            const rows = (periods ?? []).filter((period) => period.provider === provider.key);
            const max = Math.max(...rows.map((row) => row.costUsd), 0);
            const total = rows.reduce((sum, row) => sum + row.costUsd, 0);
            return (
              <div key={provider.key} className="flex flex-col gap-3 rounded-xl border border-border p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
                    <span style={{ color: provider.color }}>
                      <ProviderIcon provider={provider.key} className="size-4" />
                    </span>
                    {provider.label}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Total <span className="font-semibold tabular-nums text-foreground">{formatUsd(total)}</span>
                  </span>
                </div>
                {rows.length === 0 && (
                  <div className="flex items-center gap-2.5 rounded-lg border border-dashed border-border px-3 py-4 text-sm text-muted-foreground">
                    <KeyRound className="size-4 shrink-0" aria-hidden="true" />
                    Sin llave guardada y sin consultas.
                  </div>
                )}
                <ol className="flex flex-col gap-2">
                  {rows.map((row) => {
                    const { title, last4, icon: Icon } = periodName(row);
                    return (
                      <li
                        key={`${row.provider}-${row.from ?? "inicio"}`}
                        className={cn("flex flex-col gap-2 rounded-lg border px-3 py-2.5", row.current ? "border-primary/25 bg-primary/[0.03]" : "border-border bg-muted/20")}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex min-w-0 items-start gap-2.5">
                            <span className={cn("mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md", row.current ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
                              <Icon className="size-3.5" aria-hidden="true" />
                            </span>
                            <div className="min-w-0">
                              <p className="flex flex-wrap items-center gap-1.5 text-sm font-medium text-foreground">
                                <span>
                                  {title}
                                  {last4 && <span className="ml-1 font-mono text-[13px] tracking-tight">••••{last4}</span>}
                                </span>
                                {row.current && (
                                  <InfoBadge tone="success" dot size="sm">
                                    En uso
                                  </InfoBadge>
                                )}
                              </p>
                              <p className="mt-0.5 text-xs text-muted-foreground" title={row.savedByEmail ? `Guardada por ${row.savedByEmail}` : undefined}>
                                {periodRange(row)}
                              </p>
                            </div>
                          </div>
                          <div className="shrink-0 text-right">
                            <p className="text-sm font-semibold tabular-nums text-foreground">{formatUsd(row.costUsd)}</p>
                            <p className="text-xs text-muted-foreground">{formatInteger(row.queries)} consultas</p>
                          </div>
                        </div>
                        <span className="h-1 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                          <span className="block h-full rounded-full" style={{ width: `${max ? (row.costUsd / max) * 100 : 0}%`, background: provider.color }} />
                        </span>
                      </li>
                    );
                  })}
                </ol>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
