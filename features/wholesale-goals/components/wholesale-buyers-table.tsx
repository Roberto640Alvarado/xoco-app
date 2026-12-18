"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, Users } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TableSkeletonRows } from "@/components/ui/table-skeleton";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatInteger, formatPercent } from "@/lib/format";
import type { WholesaleClientTotals } from "../types/wholesale-goals.types";

// Cuántos compradores se ven sin expandir — Selectos puede traer ~40
// sucursales (ver plan-history), Operadora del Sur solo 1 (factura
// directo a su propia razón social, sin sub-contactos).
const VISIBLE_BUYERS = 8;

// En Odoo cada sucursal viene como "Razón social, Nombre de la sucursal"
// (ej. "Calleja S.A. de C.V., Super Selectos Escalón - 9"): se muestra solo
// la sucursal; la razón social ya la dice el título de la card. Si no trae
// coma (Operadora del Sur factura a su propia razón social), va completo.
function branchName(partnerName: string): string {
  const comma = partnerName.indexOf(", ");
  return comma > 0 ? partnerName.slice(comma + 2) : partnerName;
}

interface ClientBuyersCardProps {
  client: WholesaleClientTotals;
}

function ClientBuyersCard({ client }: ClientBuyersCardProps) {
  const [expanded, setExpanded] = useState(false);
  const hasMore = client.buyers.length > VISIBLE_BUYERS;
  const visibleBuyers = expanded ? client.buyers : client.buyers.slice(0, VISIBLE_BUYERS);

  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
      <div className="flex min-w-0 items-center gap-3 p-4 sm:p-5">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
          <Users className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-foreground">{client.clientLabel}: por sucursal</h3>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {formatInteger(client.buyers.length)} {client.buyers.length === 1 ? "sucursal" : "sucursales"} · {formatCurrency(client.amountTotal)} en total
          </p>
        </div>
      </div>

      {client.buyers.length === 0 ? (
        <div className="flex h-24 items-center justify-center border-t border-border text-sm text-muted-foreground">
          Sin facturas en el rango seleccionado
        </div>
      ) : (
        <div className="border-t border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4 sm:pl-5">Sucursal</TableHead>
                <TableHead className="text-right">Facturas</TableHead>
                <TableHead className="text-right">Ingresos</TableHead>
                <TableHead className="pr-4 text-right sm:pr-5">% del cliente</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleBuyers.map((buyer) => (
                <TableRow key={buyer.partnerId}>
                  <TableCell className="whitespace-normal pl-4 font-medium text-foreground sm:pl-5"><span title={buyer.partnerName}>{branchName(buyer.partnerName)}</span></TableCell>
                  <TableCell className="text-right tabular-nums">{formatInteger(buyer.visits)}</TableCell>
                  <TableCell className="text-right font-semibold tabular-nums">{formatCurrency(buyer.amountTotal)}</TableCell>
                  <TableCell className="pr-4 text-right tabular-nums text-muted-foreground sm:pr-5">
                    {client.amountTotal > 0 ? formatPercent(buyer.amountTotal / client.amountTotal) : "—"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {hasMore && (
            <div className="flex justify-center border-t border-border py-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setExpanded((v) => !v)}>
                {expanded ? (
                  <>
                    <ChevronUp className="h-4 w-4" aria-hidden="true" />
                    Ver menos
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-4 w-4" aria-hidden="true" />
                    Ver las {client.buyers.length - VISIBLE_BUYERS} sucursales restantes
                  </>
                )}
              </Button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

interface WholesaleBuyersTableProps {
  clients: WholesaleClientTotals[];
  isLoading: boolean;
}

// Desglose "por comprador" de cada cliente de mayoreo (ej. cada sucursal
// de Selectos) — un bloque por cliente, mismo rango de fecha que la tabla
// de Meta de arriba. Es lo que pidió el negocio como "ver por sus
// clientes o los compradores".
export function WholesaleBuyersTable({ clients, isLoading }: WholesaleBuyersTableProps) {
  if (isLoading) {
    return (
      <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Sucursal</TableHead>
              <TableHead>Facturas</TableHead>
              <TableHead>Ingresos</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableSkeletonRows rows={4} columns={3} />
          </TableBody>
        </Table>
      </div>
    );
  }

  if (clients.length === 0) {
    return (
      <div className="flex h-24 items-center justify-center rounded-2xl border border-border bg-card text-sm text-muted-foreground shadow-xs">
        Sin clientes de mayoreo configurados.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {clients.map((client) => (
        <ClientBuyersCard key={client.clientKey} client={client} />
      ))}
    </div>
  );
}
