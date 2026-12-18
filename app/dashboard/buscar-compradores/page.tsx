"use client";

import { useMemo, useState } from "react";
import { Search, SearchX, UserSearch } from "lucide-react";
import { ReportHeader } from "@/features/page-guide/components/report-header";
import { DateRangeFilter } from "@/components/filters/date-range-filter";
import { ExportExcelButton } from "@/components/ui/export-excel-button";
import { Input } from "@/components/ui/input";
import { DataTable, type DataTableColumn } from "@/design-system/components/data-table";
import { useCustomerSearch } from "@/features/sales/hooks/use-customer-search";
import { fetchCustomerSearch } from "@/features/sales/api/sales.api";
import { fileSlug, formatRange, infoRows, round2, sharePct } from "@/lib/export-helpers";
import { formatCurrency, formatInteger, formatPercent, isoDateDaysAgo, todayIsoDate } from "@/lib/format";

const MIN_QUERY_LENGTH = 2;
const SEARCH_LIMIT = 30;
// El Excel pide todos los compradores que coinciden, no solo los 30 de pantalla.
const EXPORT_LIMIT = 1000;

type CustomerResult = NonNullable<ReturnType<typeof useCustomerSearch>["data"]>[number];

// En Odoo un comprador de una empresa viene como "Razón social, Sucursal":
// se muestra la sucursal en grande y la empresa matriz debajo.
function splitName(result: CustomerResult): { name: string; parent: string | null } {
  const isChild = result.commercialPartnerId !== result.partnerId;
  const prefix = `${result.commercialPartnerName}, `;
  const name = isChild && result.partnerName.startsWith(prefix) ? result.partnerName.slice(prefix.length) : result.partnerName;
  return { name, parent: isChild ? result.commercialPartnerName : null };
}

function EmptyState({ icon: Icon, title, description }: { icon: typeof Search; title: string; description: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 border-t border-border px-4 py-12 text-center">
      <span className="flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <p className="text-sm font-medium text-foreground">{title}</p>
      <p className="max-w-sm text-sm text-muted-foreground">{description}</p>
    </div>
  );
}

// Buscador general de compradores: cualquier partner de Odoo con facturas
// en el rango, no solo los clientes de mayoreo fijos de
// /dashboard/ventas-mayoreo (ver plan-history
// "buscador-compradores-efectivo-otros-medios"). Diseño de Visitas:
// encabezado compacto y una card con el buscador y los resultados.
export default function BuscarCompradoresPage() {
  const [q, setQ] = useState("");
  const [dateFrom, setDateFrom] = useState(isoDateDaysAgo(29));
  const [dateTo, setDateTo] = useState(todayIsoDate());

  const search = useCustomerSearch({ q, dateFrom, dateTo, limit: SEARCH_LIMIT });
  const results = useMemo(() => search.data ?? [], [search.data]);
  const showHint = q.trim().length < MIN_QUERY_LENGTH;
  const total = results.reduce((sum, result) => sum + result.amountTotal, 0);

  const columns = useMemo<DataTableColumn<CustomerResult>[]>(
    () => [
      {
        id: "buyer",
        header: "Comprador",
        label: "Comprador",
        cell: (row) => {
          const { name, parent } = splitName(row);
          return (
            <span className="flex min-w-0 flex-col">
              <span className="font-medium text-foreground" title={row.partnerName}>{name}</span>
              {parent && <span className="text-xs text-muted-foreground">{parent}</span>}
            </span>
          );
        },
        mobile: "title",
      },
      { id: "invoices", header: "Facturas", label: "Facturas", align: "right", nowrap: true, cell: (row) => <span className="tabular-nums">{formatInteger(row.visits)}</span> },
      { id: "revenue", header: "Ingresos", label: "Ingresos", align: "right", nowrap: true, cell: (row) => <span className="font-semibold tabular-nums">{formatCurrency(row.amountTotal)}</span> },
      {
        id: "share",
        header: "% de los resultados",
        label: "% de los resultados",
        align: "right",
        nowrap: true,
        cell: (row) => <span className="tabular-nums text-muted-foreground">{total > 0 ? formatPercent(row.amountTotal / total) : "—"}</span>,
      },
    ],
    [total],
  );

  return (
    <div className="flex flex-col gap-6">
      <ReportHeader page="buscar-compradores" guide="inline">
        <DateRangeFilter
          value={{ dateFrom, dateTo }}
          onChange={(next) => {
            setDateFrom(next.dateFrom);
            setDateTo(next.dateTo);
          }}
          maxDate={todayIsoDate()}
        />
        <ExportExcelButton
          filename={`compradores-${fileSlug(q.trim()) || "busqueda"}`}
          disabled={showHint || search.isLoading || results.length === 0}
          // En pantalla se ven los primeros 30; el Excel trae todos los que coinciden.
          sheets={async () => {
            const all = await fetchCustomerSearch({ q: q.trim(), dateFrom, dateTo, limit: EXPORT_LIMIT });
            const allTotal = all.reduce((sum, result) => sum + result.amountTotal, 0);
            return [
              {
                name: "Resumen",
                rows: infoRows([
                  ["Búsqueda", q.trim()],
                  ["Período", formatRange(dateFrom, dateTo)],
                  ["Compradores", all.length],
                  ["Ingresos ($)", round2(allTotal)],
                ]),
              },
              {
                name: "Compradores",
                rows: all.map((result, index) => ({
                  "#": index + 1,
                  Comprador: result.partnerName,
                  "Cliente (empresa matriz)": result.commercialPartnerId === result.partnerId ? "" : result.commercialPartnerName,
                  Facturas: result.visits,
                  "Ingresos ($)": round2(result.amountTotal),
                  "% de los resultados": sharePct(result.amountTotal, allTotal),
                })),
              },
            ];
          }}
        />
      </ReportHeader>

      <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
        <div className="flex flex-col gap-4 p-4 sm:p-5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
              <UserSearch className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 className="text-base font-semibold text-foreground">Compradores</h2>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {showHint || search.isLoading || results.length === 0
                  ? "Busca por nombre de empresa, sucursal o persona; se cuentan sus facturas del rango."
                  : `${results.length} ${results.length === 1 ? "resultado" : "resultados"} · ${formatCurrency(total)} en total${results.length === SEARCH_LIMIT ? " (se muestran los primeros 30; Exportar trae todos)" : ""}`}
              </p>
            </div>
          </div>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              id="customerQuery"
              type="search"
              aria-label="Nombre del comprador"
              placeholder="Ej. Selectos, Calleja, Ana…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="h-11 pl-9 text-base"
              autoFocus
            />
          </div>
        </div>

        {showHint ? (
          <EmptyState icon={Search} title="Escribe para buscar" description={`Escribe al menos ${MIN_QUERY_LENGTH} letras del nombre del comprador o de su empresa.`} />
        ) : !search.isLoading && results.length === 0 ? (
          <EmptyState icon={SearchX} title={`Sin resultados para “${q.trim()}”`} description="Prueba con otra parte del nombre o amplía el rango de fechas." />
        ) : (
          <DataTable
            columns={columns}
            rows={results}
            getRowKey={(row) => row.partnerId}
            isLoading={search.isLoading}
            emptyMessage="Sin resultados"
            itemLabel={{ singular: "comprador", plural: "compradores" }}
            columnFilters={false}
            className="rounded-none border-0 border-t"
          />
        )}
      </section>
    </div>
  );
}
