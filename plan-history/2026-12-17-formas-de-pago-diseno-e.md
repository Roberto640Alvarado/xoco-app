# Formas de pago: mismo diseño que las demás

## Objetivo
Aplicar en Ventas › Formas de pago el diseño de Visitas y Resumen.

## Cambios realizados
- `SalesFiltersBar guide="inline"`.
- Las tres tarjetas (Efectivo, Otros medios, Total) pasan a `KpiCard` con
  el % del total y la cantidad de pagos.
- `payment-methods-chart-card.tsx` con `ChartContainer`: card con ícono,
  leyenda de tipos y barras por método coloreadas por tipo, valor al lado y
  tooltip con tipo, total y pagos. Se borró
  `components/charts/payment-methods-chart.tsx`.
- `payment-methods-table.tsx`: DataTable con Método, Tipo (con su color),
  Pagos, Total y % del total, fila Total al final.
- Paleta categórica validada con la skill de dataviz como variables CSS
  (`--series-1..5` en `globals.css`, claro y oscuro). La usan los tipos de
  pago y las tiendas de Tráfico diario / Venta diaria (`STORE_COLORS`).
- El período B del filtro de Comparación ahora es gris, igual que su gráfica.
- Tour con el paso de la tabla.

## Resultado final
Encabezado compacto, 3 tarjetas, gráfica por método y tabla de detalle.
