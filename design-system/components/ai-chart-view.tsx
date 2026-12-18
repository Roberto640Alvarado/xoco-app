"use client";

import { useMemo, type ReactElement, type ReactNode } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { cn } from "cn";
import { formatValue } from "@/lib/value-format";
import type { AiChart } from "@/types/ai-visuals";

// Paleta categórica validada del panel (--series-1..5 en globals.css, claro
// y oscuro): cacao de la marca, azul, aqua, ámbar y magenta. Es la misma de
// las tiendas y los tipos de pago, así todas las gráficas se leen igual.
const COLORS = ["var(--series-1)", "var(--series-2)", "var(--series-3)", "var(--series-4)", "var(--series-5)"];

// Props fijas fuera del componente: Recharts 3 registra cada serie en su
// store y, si recibe un objeto nuevo en cada render (ej. un arreglo literal),
// puede entrar en un ciclo de actualizaciones mientras el contenedor cambia
// de tamaño ("Maximum update depth exceeded").
const BAR_RADIUS: [number, number, number, number] = [4, 4, 0, 0];
const LINE_DOT = { r: 3 };
const TICK = { fontSize: 11, fill: "var(--muted-foreground)" };
const LEGEND_STYLE = { fontSize: 12, lineHeight: "16px" };
const PIE_LEGEND_STYLE = { fontSize: 12 };
const GRID_CURSOR = { fill: "var(--muted)", opacity: 0.7 };
/** Alto fijo de la leyenda: si se mide sola, al acomodarse en dos líneas cambia el alto de la gráfica y vuelve a medirse sin fin. */
const LEGEND_HEIGHT = 36;
/** Espera a que termine el cambio de tamaño antes de volver a dibujar. */
const RESIZE_DEBOUNCE_MS = 80;

function ChartTooltip({
  active,
  payload,
  label,
  format,
}: {
  active?: boolean;
  payload?: { name?: string; value?: number; color?: string; payload?: { fill?: string } }[];
  label?: string;
  format?: AiChart["formato"];
}) {
  if (!active || !payload?.length) return null;
  // Mismo aspecto que el tooltip de shadcn (ChartTooltipContent) del resto del panel.
  return (
    <div className="grid min-w-[8rem] gap-1.5 rounded-lg border border-border/50 bg-background px-2.5 py-1.5 text-xs shadow-xl">
      {label && <p className="font-medium text-foreground">{label}</p>}
      {payload.map((item, index) => (
        <div key={index} className="flex w-full items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <span className="size-2.5 shrink-0 rounded-[2px]" style={{ background: item.color ?? item.payload?.fill }} aria-hidden="true" />
            {item.name}
          </span>
          <span className="font-mono font-medium tabular-nums text-foreground">{formatValue(item.value ?? null, format)}</span>
        </div>
      ))}
    </div>
  );
}

interface AiChartViewProps {
  chart: AiChart;
  /** Botones a la derecha del título (exportar, agregar al informe...). */
  actions?: ReactNode;
  className?: string;
}

/**
 * Gráfica con el formato de Xoco IA (barras, líneas, área o pastel): título,
 * gráfica y nota. La usan el chat de Xoco IA y el informe semanal, que guarda
 * la gráfica como datos (no como imagen) y la vuelve a dibujar igual.
 */
export function AiChartView({ chart, actions, className }: AiChartViewProps) {
  const rows = useMemo(
    () =>
      chart.etiquetas.map((label, index) => {
        const row: Record<string, string | number> = { label };
        chart.series.forEach((serie, serieIndex) => {
          row[`s${serieIndex}`] = serie.valores[index] ?? 0;
        });
        return row;
      }),
    [chart.etiquetas, chart.series],
  );
  const tick = TICK;
  const yTick = (value: number) => formatValue(value, chart.formato, true);
  const multi = chart.series.length > 1;

  let content: ReactElement;
  if (chart.tipo === "pastel") {
    const data = chart.etiquetas.map((label, index) => ({ name: label, value: chart.series[0]?.valores[index] ?? 0 }));
    const total = data.reduce((sum, item) => sum + Math.max(0, item.value), 0);
    const share = (value: number) => (total > 0 ? `${((value / total) * 100).toFixed(0)}%` : "0%");
    content = (
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          innerRadius="48%"
          outerRadius="72%"
          paddingAngle={2}
          stroke="var(--card)"
          strokeWidth={2}
          labelLine={{ stroke: "var(--muted-foreground)", strokeWidth: 1 }}
          // Cada parte dice qué es y cuánto pesa, sin depender del color.
          label={({ name, value }: { name?: string; value?: number }) => `${name ?? ""} ${share(value ?? 0)}`}
          fontSize={12}
        >
          {data.map((_, index) => (
            <Cell key={index} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip content={<ChartTooltip format={chart.formato} />} />
        <Legend
          wrapperStyle={PIE_LEGEND_STYLE}
          formatter={(value: string, entry: { payload?: { value?: number } }) => (
            <span style={{ color: "var(--foreground)" }}>
              {value}: {formatValue(entry.payload?.value ?? 0, chart.formato)} ({share(entry.payload?.value ?? 0)})
            </span>
          )}
        />
      </PieChart>
    );
  } else {
    const common = (
      <>
        <CartesianGrid stroke="var(--border)" strokeOpacity={0.6} vertical={false} />
        <XAxis dataKey="label" tick={tick} tickLine={false} axisLine={false} interval="preserveStartEnd" />
        <YAxis tick={tick} tickLine={false} axisLine={false} tickFormatter={yTick} width={64} />
        <Tooltip content={<ChartTooltip format={chart.formato} />} cursor={GRID_CURSOR} />
        {multi && <Legend height={LEGEND_HEIGHT} wrapperStyle={LEGEND_STYLE} />}
      </>
    );
    if (chart.tipo === "barras") {
      content = (
        <BarChart data={rows}>
          {common}
          {chart.series.map((serie, index) => (
            <Bar key={index} dataKey={`s${index}`} name={serie.nombre} fill={COLORS[index % COLORS.length]} radius={BAR_RADIUS} maxBarSize={44} />
          ))}
        </BarChart>
      );
    } else if (chart.tipo === "area") {
      content = (
        <AreaChart data={rows}>
          {common}
          {chart.series.map((serie, index) => (
            <Area key={index} type="monotone" dataKey={`s${index}`} name={serie.nombre} stroke={COLORS[index % COLORS.length]} fill={COLORS[index % COLORS.length]} fillOpacity={0.15} strokeWidth={2} />
          ))}
        </AreaChart>
      );
    } else {
      content = (
        <LineChart data={rows}>
          {common}
          {chart.series.map((serie, index) => (
            <Line key={index} type="monotone" dataKey={`s${index}`} name={serie.nombre} stroke={COLORS[index % COLORS.length]} strokeWidth={2.5} dot={LINE_DOT} />
          ))}
        </LineChart>
      );
    }
  }

  return (
    <figure className={cn("w-full rounded-2xl border border-border bg-card p-3 shadow-xs sm:p-4", className)}>
      {(chart.titulo || actions) && (
        <figcaption className="mb-3 flex items-center justify-between gap-2 text-sm font-semibold text-foreground">
          <span className="min-w-0 truncate">{chart.titulo}</span>
          {actions}
        </figcaption>
      )}
      <div className="h-64 w-full sm:h-72">
        <ResponsiveContainer width="100%" height="100%" debounce={RESIZE_DEBOUNCE_MS}>
          {content}
        </ResponsiveContainer>
      </div>
      {chart.nota && <p className="mt-2 text-xs text-muted-foreground">{chart.nota}</p>}
    </figure>
  );
}
