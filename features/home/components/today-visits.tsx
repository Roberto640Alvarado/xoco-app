"use client";

import { useState } from "react";
import { Bar, BarChart, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { motion, useReducedMotion } from "framer-motion";
import { CalendarClock, Clock, Flame, Store, Users } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { KpiCard } from "@/design-system/components/kpi-card";
import { formatInteger } from "@/lib/format";
import { PERIOD_A_COLOR, PERIOD_B_COLOR } from "@/lib/chart-colors";
import { cn } from "@/lib/utils";
import { useTodaySales } from "../hooks/use-today-sales";
import { Change, ErrorBox, Legend, LiveHeader, LoadingBlock, hourLabel, visibleHours } from "./today-sales";
import { DEFAULT_COMPARE, compareText, type CompareChoice } from "../lib/today-compare";
import { CompareContext, useCompareText } from "./compare-context";
import type { TodayHour, TodayStore, TodaySummary } from "../types/today-sales.types";

const TODAY = PERIOD_A_COLOR;
const LAST_WEEK = PERIOD_B_COLOR;
const ALL = "todas";

// Visitas = órdenes de caja (el mismo criterio de Tráfico › Visitas). Usa la
// misma consulta que "Ventas de hoy" (/sales/today), así que no pide nada extra.

function visitsText(count: number): string {
  return `${formatInteger(count)} ${count === 1 ? "visita" : "visitas"}`;
}

function VisitsTooltip({ active, payload, label }: { active?: boolean; payload?: { payload?: TodayHour }[]; label?: number }) {
  const cmp = useCompareText();
  if (!active || !payload?.length || label === undefined) return null;
  const slot = payload[0]?.payload;
  return (
    <div className="grid min-w-[10rem] gap-1.5 rounded-lg border border-border/50 bg-background px-2.5 py-1.5 text-xs shadow-xl">
      <p className="font-medium text-foreground">
        {hourLabel(label)} – {hourLabel((label + 1) % 24)}
      </p>
      <div className="flex items-center justify-between gap-4">
        <span className="flex items-center gap-1.5 text-muted-foreground">
          <span className="size-2.5 rounded-[2px]" style={{ background: TODAY }} aria-hidden="true" />
          Hoy
        </span>
        <span className="font-mono font-medium tabular-nums text-foreground">{formatInteger(slot?.orders ?? 0)}</span>
      </div>
      <div className="flex items-center justify-between gap-4">
        <span className="flex items-center gap-1.5 text-muted-foreground">
          <span className="h-0.5 w-2.5 border-t-2 border-dashed" style={{ borderColor: LAST_WEEK }} aria-hidden="true" />
          {cmp.short}
        </span>
        <span className="font-mono font-medium tabular-nums text-foreground">{formatInteger(slot?.lastWeekOrders ?? 0)}</span>
      </div>
    </div>
  );
}

function VisitsChart({ byHour, currentHour, height = "h-56" }: { byHour: TodayHour[]; currentHour: number; height?: string }) {
  const cmp = useCompareText();
  const data = visibleHours(byHour, currentHour).map((slot) => ({ ...slot, lastWeekOrders: slot.lastWeekOrders ?? 0 }));
  const hasLastWeek = byHour.some((slot) => slot.lastWeekOrders !== undefined);
  return (
    <div className={cn("w-full", height)}>
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ left: 0, right: 4, top: 4 }}>
          <CartesianGrid stroke="var(--border)" strokeOpacity={0.6} vertical={false} />
          <XAxis dataKey="hour" tickFormatter={hourLabel} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
          <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} width={32} />
          <Tooltip content={<VisitsTooltip />} cursor={{ fill: "var(--muted)", opacity: 0.7 }} />
          <Bar dataKey="orders" name="Hoy" fill={TODAY} radius={[4, 4, 0, 0]} maxBarSize={34} />
          {hasLastWeek && <Line dataKey="lastWeekOrders" name={cmp.short} type="monotone" stroke={LAST_WEEK} strokeWidth={2} strokeDasharray="5 4" dot={false} />}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

function Header({ asOf, refetch, fetching, compare, onCompareChange }: { asOf?: string; refetch: () => void; fetching: boolean; compare: CompareChoice; onCompareChange: (next: CompareChoice) => void }) {
  const cmp = useCompareText();
  return (
    <LiveHeader
      title="Visitas de hoy"
      description={`Órdenes de caja hasta las ${asOf ?? "…"}, contra ${cmp.phrase} a la misma hora.`}
      refetch={refetch}
      fetching={fetching}
      compare={compare}
      onCompareChange={onCompareChange}
    />
  );
}

/** Tarjetas: visitas de hoy, el día comparado a esta hora, hora con más visitas y la cuarta según el caso. */
function Kpis({ summary, fourth }: { summary: TodaySummary; fourth: React.ReactNode }) {
  const cmp = useCompareText();
  const change = summary.ordersChangePct ?? null;
  const busiest = summary.busiestHour ?? null;
  const busiestCount = busiest === null ? 0 : (summary.byHour.find((slot) => slot.hour === busiest)?.orders ?? 0);
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      <KpiCard
        icon={Users}
        label="Visitas hoy"
        value={formatInteger(summary.orders)}
        footnote={change === null ? `Sin visitas ${cmp.phrase} a esta hora` : `${change >= 0 ? "+" : "−"}${Math.abs(change).toFixed(1)}% contra ${cmp.phrase}`}
        tone={change === null ? "muted" : change >= 0 ? "up" : "down"}
      />
      <KpiCard
        icon={CalendarClock}
        label={cmp.short}
        value={summary.lastWeekOrdersToNow === undefined ? "—" : formatInteger(summary.lastWeekOrdersToNow)}
        footnote={`Visitas de ${cmp.phrase} a esta hora`}
      />
      <KpiCard
        icon={Flame}
        label="Hora con más visitas"
        value={busiest === null ? "—" : hourLabel(busiest)}
        footnote={busiest === null ? "Sin visitas aún" : visitsText(busiestCount)}
      />
      {fourth}
    </div>
  );
}

function MiniBars({ byHour, currentHour }: { byHour: TodayHour[]; currentHour: number }) {
  return (
    <div className="h-12 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={visibleHours(byHour, currentHour)} margin={{ top: 2, bottom: 0, left: 0, right: 0 }}>
          <Bar dataKey="orders" fill={TODAY} radius={[2, 2, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function StoreCard({ store, rank, currentHour, maxOrders, selected, onSelect }: { store: TodayStore; rank: number; currentHour: number; maxOrders: number; selected: boolean; onSelect: () => void }) {
  const reduce = useReducedMotion();
  const cmp = useCompareText();
  return (
    <motion.button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      title={selected ? "Ver todas las tiendas en la gráfica" : `Ver ${store.storeName} en la gráfica por hora`}
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: rank * 0.05 }}
      className={cn(
        "flex flex-col gap-3 rounded-2xl border bg-card p-4 text-left shadow-xs transition-colors",
        selected ? "border-[#7b4a30] ring-1 ring-[#7b4a30]/40" : "border-border hover:border-foreground/20",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-foreground">{store.storeName}</p>
          <p className="text-xs text-muted-foreground">
            {`${cmp.short}: ${store.lastWeekOrdersToNow === undefined ? "—" : formatInteger(store.lastWeekOrdersToNow)}`}
          </p>
        </div>
        <Change value={store.ordersChangePct ?? null} compact />
      </div>
      <div className="flex items-end justify-between gap-2">
        <span className="text-2xl font-semibold tabular-nums text-foreground">{formatInteger(store.orders)}</span>
        <span className="text-xs text-muted-foreground">{store.lastOrderTime ? `Última: ${store.lastOrderTime}` : "Sin visitas aún"}</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
        <div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${maxOrders ? (store.orders / maxOrders) * 100 : 0}%`, background: TODAY }} />
      </div>
      <MiniBars byHour={store.byHour} currentHour={currentHour} />
    </motion.button>
  );
}

/** Admin y Finanzas: las visitas del día en todas las tiendas. */
export function TodayVisitsAllStores() {
  const [compare, setCompare] = useState<CompareChoice>(DEFAULT_COMPARE);
  const { data, isLoading, isError, error, refetch, isFetching } = useTodaySales(true, compare);
  const currentHour = data ? Number(data.asOf.slice(0, 2)) : 12;
  const stores = [...(data?.stores ?? [])].sort((a, b) => b.orders - a.orders);
  const maxOrders = Math.max(...stores.map((store) => store.orders), 0);
  const [chartStore, setChartStore] = useState<string>(ALL);
  const selectedStore = stores.find((store) => String(store.posConfigId) === chartStore);
  const leader = stores[0] && stores[0].orders > 0 ? stores[0] : null;

  return (
    <CompareContext.Provider value={compareText(compare.compare, data?.compareDate ?? data?.lastWeekDate)}>
      <section className="flex flex-col gap-4 rounded-3xl border border-border bg-muted/30 p-4 sm:p-5 dark:bg-muted/15">
        <Header asOf={data?.asOf} refetch={() => void refetch()} fetching={isFetching} compare={compare} onCompareChange={setCompare} />
        {isError ? (
          <ErrorBox error={error} fallback="No se pudieron cargar las visitas de hoy." />
        ) : isLoading || !data ? (
          <LoadingBlock stores />
        ) : (
          <>
            <Kpis
              summary={data.totals}
              fourth={
                <KpiCard
                  icon={Store}
                  label="Tienda con más visitas"
                  value={leader ? leader.storeName : "—"}
                  footnote={leader ? visitsText(leader.orders) : "Sin visitas aún"}
                />
              }
            />
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {stores.map((store, index) => (
                <StoreCard
                  key={store.posConfigId}
                  store={store}
                  rank={index}
                  currentHour={currentHour}
                  maxOrders={maxOrders}
                  selected={selectedStore?.posConfigId === store.posConfigId}
                  onSelect={() => setChartStore(selectedStore?.posConfigId === store.posConfigId ? ALL : String(store.posConfigId))}
                />
              ))}
            </div>
            <div className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-4 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold text-foreground">Visitas por hora</h3>
                  <Select value={chartStore} onValueChange={(next) => setChartStore(String(next ?? ALL))}>
                    <SelectTrigger className="h-8 min-w-44" aria-label="Tienda de la gráfica de visitas">
                      <SelectValue>
                        {(raw: string) => (!raw || raw === ALL ? "Todas las tiendas" : (stores.find((store) => String(store.posConfigId) === raw)?.storeName ?? "Tienda"))}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={ALL}>Todas las tiendas</SelectItem>
                      {stores.map((store) => (
                        <SelectItem key={store.posConfigId} value={String(store.posConfigId)}>
                          {store.storeName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {selectedStore && <span className="text-xs text-muted-foreground">{visitsText(selectedStore.orders)}</span>}
                </div>
                <Legend />
              </div>
              <VisitsChart byHour={(selectedStore ?? data.totals).byHour} currentHour={currentHour} />
            </div>
          </>
        )}
      </section>
    </CompareContext.Provider>
  );
}

/** Vendedor: las visitas de su tienda, hora por hora. */
export function TodayVisitsMyStore() {
  const [compare, setCompare] = useState<CompareChoice>(DEFAULT_COMPARE);
  const { data, isLoading, isError, error, refetch, isFetching } = useTodaySales(true, compare);
  const currentHour = data ? Number(data.asOf.slice(0, 2)) : 12;
  const store = data?.stores[0];
  const summary = store ?? data?.totals;

  return (
    <CompareContext.Provider value={compareText(compare.compare, data?.compareDate ?? data?.lastWeekDate)}>
      <section className="flex flex-col gap-4 rounded-3xl border border-border bg-muted/30 p-4 sm:p-5 dark:bg-muted/15">
        <Header asOf={data?.asOf} refetch={() => void refetch()} fetching={isFetching} compare={compare} onCompareChange={setCompare} />
        {isError ? (
          <ErrorBox error={error} fallback="No se pudieron cargar las visitas de hoy." />
        ) : isLoading || !data || !summary ? (
          <LoadingBlock />
        ) : (
          <>
            <Kpis
              summary={summary}
              fourth={<KpiCard icon={Clock} label="Última visita" value={summary.lastOrderTime ?? "—"} footnote={summary.lastOrderTime ? "Hora de la última orden" : "Sin visitas aún"} />}
            />
            <div className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-4 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-foreground">Visitas por hora{store ? ` · ${store.storeName}` : ""}</h3>
                <Legend />
              </div>
              <VisitsChart byHour={summary.byHour} currentHour={currentHour} height="h-64" />
            </div>
          </>
        )}
      </section>
    </CompareContext.Provider>
  );
}
