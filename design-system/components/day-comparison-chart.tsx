"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { cn } from "cn";

export interface DayComparisonPoint {
  /** Ej. "Sáb 12". */
  label: string;
  /** Valor de este período; null si el día todavía no llega (no se dibuja barra). */
  current: number | null;
  previous: number;
}

interface DayComparisonChartProps {
  title: string;
  points: DayComparisonPoint[];
  format: (value: number) => string;
  /** Formato corto para el eje y las etiquetas (ej. "$1.2K"); por defecto `format`. */
  shortFormat?: (value: number) => string;
  /** Línea de resumen arriba de la gráfica (ej. total de la semana y su cambio). */
  summary?: ReactNode;
  currentName?: string;
  previousName?: string;
  className?: string;
}

const CURRENT_COLOR = "var(--color-chart-1)";
const PREVIOUS_COLOR = "var(--color-chart-2)";
const UP_COLOR = "var(--color-emerald-600)";
const DOWN_COLOR = "var(--destructive)";
const RESIZE_DEBOUNCE_MS = 80;
// Por debajo de este ancho (celular) cada día se rotula en tres renglones
// cortos ("Sáb" / "5" / "▲27%") para que no se encimen.
const COMPACT_WIDTH = 520;

interface Row {
  label: string;
  current: number | null;
  previous: number;
  change: number | null;
}

function changeOf(current: number | null, previous: number): number | null {
  if (current === null || previous === 0) return null;
  return ((current - previous) / previous) * 100;
}

// Debajo de cada día: el % contra la semana pasada (▲ verde / ▼ rojo), o
// "pendiente" si el día aún no llega. Así el cambio se lee sin pasar el mouse.
function DayTick({ x, y, payload, rows, compact }: { x?: number; y?: number; payload?: { value: string }; rows: Map<string, Row>; compact: boolean }) {
  const row = payload ? rows.get(payload.value) : undefined;
  const change = row?.change ?? null;
  const pending = row?.current === null;
  const flat = change !== null && Math.abs(change) < 0.5;
  const arrow = change !== null && change > 0 ? "▲" : "▼";
  const text = pending ? (compact ? "—" : "pendiente") : change === null ? "" : flat ? "= igual" : `${arrow}${compact ? "" : " "}${Math.abs(change).toFixed(0)}%`;
  const color = pending || change === null || flat ? "var(--muted-foreground)" : change > 0 ? UP_COLOR : DOWN_COLOR;
  const [weekday, dayNumber] = (payload?.value ?? "").split(" ");
  return (
    <g transform={`translate(${x ?? 0},${y ?? 0})`}>
      {compact ? (
        <>
          <text dy={12} textAnchor="middle" fontSize={11} fill="var(--foreground)">
            {weekday}
          </text>
          <text dy={25} textAnchor="middle" fontSize={11} fill="var(--muted-foreground)">
            {dayNumber}
          </text>
          <text dy={39} textAnchor="middle" fontSize={10} fontWeight={600} fill={color}>
            {text}
          </text>
        </>
      ) : (
        <>
          <text dy={14} textAnchor="middle" fontSize={12} fill="var(--foreground)">
            {payload?.value}
          </text>
          <text dy={30} textAnchor="middle" fontSize={11} fontWeight={600} fill={color}>
            {text}
          </text>
        </>
      )}
    </g>
  );
}

// Ancho del contenedor, para decidir el rótulo compacto en celular.
function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return { ref, width };
}

function DayTooltip({ active, payload, label, format, currentName, previousName }: { active?: boolean; payload?: { payload?: Row }[]; label?: string; format: (value: number) => string; currentName: string; previousName: string }) {
  const row = payload?.[0]?.payload;
  if (!active || !row) return null;
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 text-xs shadow-md">
      <p className="mb-1 font-semibold text-foreground">{label}</p>
      <p className="flex items-center gap-2 text-muted-foreground">
        <span className="size-2 rounded-full" style={{ background: CURRENT_COLOR }} />
        {currentName}: <span className="font-medium text-foreground">{row.current === null ? "aún no llega" : format(row.current)}</span>
      </p>
      <p className="flex items-center gap-2 text-muted-foreground">
        <span className="size-2 rounded-full" style={{ background: PREVIOUS_COLOR }} />
        {previousName}: <span className="font-medium text-foreground">{format(row.previous)}</span>
      </p>
    </div>
  );
}

/**
 * Barras día por día de este período (oscuro) contra el anterior (claro),
 * pensada para leerse sin explicación: el valor de este período va encima de
 * su barra, el % de cambio debajo de cada día (▲ verde / ▼ rojo) y los días
 * que aún no llegan no tienen barra ni ceros, solo "pendiente". Todos los
 * días se rotulan (nunca se salta uno).
 */
export function DayComparisonChart({
  title,
  points,
  format,
  shortFormat = format,
  summary,
  currentName = "Esta semana",
  previousName = "Semana pasada",
  className,
}: DayComparisonChartProps) {
  const rows = useMemo<Row[]>(() => points.map((point) => ({ ...point, change: changeOf(point.current, point.previous) })), [points]);
  const byLabel = useMemo(() => new Map(rows.map((row) => [row.label, row])), [rows]);
  const { ref, width } = useWidth<HTMLDivElement>();
  const compact = width > 0 && width < COMPACT_WIDTH;

  return (
    <figure className={cn("flex w-full min-w-0 flex-col gap-2", className)}>
      <figcaption className="flex flex-col gap-1">
        <span className="text-sm font-semibold text-foreground">{title}</span>
        {summary && <span className="text-xs text-muted-foreground">{summary}</span>}
        <span className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: CURRENT_COLOR }} aria-hidden="true" />
            {currentName}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: PREVIOUS_COLOR }} aria-hidden="true" />
            {previousName}
          </span>
        </span>
      </figcaption>
      <div ref={ref} className="h-64 w-full sm:h-72">
        <ResponsiveContainer width="100%" height="100%" debounce={RESIZE_DEBOUNCE_MS}>
          <BarChart data={rows} margin={{ top: 22, right: 4, left: 0, bottom: 4 }} barGap={compact ? 1 : 3}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
            <XAxis dataKey="label" interval={0} tickLine={false} axisLine={false} height={compact ? 48 : 40} tick={<DayTick rows={byLabel} compact={compact} />} />
            <YAxis tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} tickFormatter={shortFormat} width={compact ? 40 : 52} />
            <Tooltip content={<DayTooltip format={format} currentName={currentName} previousName={previousName} />} cursor={{ fill: "var(--muted)", opacity: 0.4 }} />
            <Bar dataKey="current" name={currentName} fill={CURRENT_COLOR} radius={[4, 4, 0, 0]} maxBarSize={36}>
              <LabelList dataKey="current" position="top" fontSize={11} fontWeight={600} fill="var(--foreground)" formatter={(value: unknown) => (typeof value === "number" ? shortFormat(value) : "")} />
            </Bar>
            <Bar dataKey="previous" name={previousName} fill={PREVIOUS_COLOR} radius={[4, 4, 0, 0]} maxBarSize={36} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </figure>
  );
}
