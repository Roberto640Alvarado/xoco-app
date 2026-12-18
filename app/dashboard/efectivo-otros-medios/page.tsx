"use client";

import { useState } from "react";
import { Banknote, CreditCard, Wallet } from "lucide-react";
import { SalesFiltersBar } from "@/features/sales/components/sales-filters";
import { ExportExcelButton } from "@/components/ui/export-excel-button";
import { KpiCard } from "@/design-system/components/kpi-card";
import { PaymentMethodsChartCard } from "@/features/sales/components/payment-methods-chart-card";
import { PaymentMethodsTable } from "@/features/sales/components/payment-methods-table";
import { usePaymentMethodsSummary } from "@/features/sales/hooks/use-payment-methods-summary";
import { paymentMethodTypeMeta } from "@/features/sales/utils/payment-method-type";
import { formatCurrency, formatInteger, formatPercent, isoDateDaysAgo, todayIsoDate } from "@/lib/format";
import { useVendedorStoreFilter } from "@/features/sales/hooks/use-vendedor-store-filter";
import { useStores } from "@/features/sales/hooks/use-stores";
import { fileSlug, round2, sharePct, storeLabel } from "@/lib/export-helpers";
import type { SalesFilters } from "@/features/sales/types/sales.types";

// Método de pago en 2 categorías (Efectivo vs. otros medios) más el detalle
// por método (ver features/sales/utils/payment-method-type.ts). Diseño de
// Visitas: encabezado compacto, tarjetas, gráfica y tabla en cards.
export default function EfectivoOtrosMediosPage() {
  const { defaultPosConfigId } = useVendedorStoreFilter();
  const { data: stores } = useStores();
  const [filters, setFilters] = useState<SalesFilters>({
    dateFrom: isoDateDaysAgo(29),
    dateTo: todayIsoDate(),
    posConfigId: defaultPosConfigId,
  });

  const summary = usePaymentMethodsSummary(filters);
  const methods = summary.data?.methods ?? [];
  const total = summary.data?.total.amountTotal ?? 0;
  const state = { isLoading: summary.isLoading, isError: summary.isError };

  function shareText(amount: number, count: number): string {
    const share = total > 0 ? `${formatPercent(amount / total)} del total · ` : "";
    return `${share}${formatInteger(count)} ${count === 1 ? "pago" : "pagos"}`;
  }

  return (
    <div className="flex flex-col gap-6">
      <SalesFiltersBar
        page="formas-de-pago"
        guide="inline"
        filters={filters}
        onChange={setFilters}
        actions={
          <ExportExcelButton
            filename={`formas-de-pago-${fileSlug(storeLabel(filters.posConfigId, stores))}`}
            disabled={summary.isLoading || methods.length === 0}
            sheets={() => [
              {
                name: "Métodos de pago",
                rows: methods.map((method) => ({
                  Método: method.paymentMethodName,
                  Tipo: paymentMethodTypeMeta(method.type).label,
                  Pagos: method.paymentCount,
                  "Total ($)": round2(method.amountTotal),
                  "% del total": sharePct(method.amountTotal, total),
                })),
              },
            ]}
          />
        }
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        <KpiCard
          label="Efectivo"
          icon={Banknote}
          value={formatCurrency(summary.data?.cash.amountTotal ?? 0)}
          footnote={shareText(summary.data?.cash.amountTotal ?? 0, summary.data?.cash.paymentCount ?? 0)}
          {...state}
        />
        <KpiCard
          label="Otros medios"
          icon={CreditCard}
          value={formatCurrency(summary.data?.other.amountTotal ?? 0)}
          footnote={shareText(summary.data?.other.amountTotal ?? 0, summary.data?.other.paymentCount ?? 0)}
          {...state}
        />
        <KpiCard
          label="Total"
          icon={Wallet}
          value={formatCurrency(total)}
          footnote={`${formatInteger(summary.data?.total.paymentCount ?? 0)} pagos en el rango`}
          {...state}
        />
      </div>

      <PaymentMethodsChartCard methods={methods} isLoading={summary.isLoading} errorMessage={summary.error?.message} />

      <PaymentMethodsTable methods={methods} total={summary.data?.total} isLoading={summary.isLoading} />
    </div>
  );
}
