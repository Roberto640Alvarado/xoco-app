# Venta mensual: mismo diseño que Tráfico de tiendas

## Objetivo
Aplicar en Ventas › Venta mensual el diseño de Tráfico de tiendas.

## Cambios realizados
- `ReportHeader guide="inline"`.
- `lib/sales-goals-totals.ts`: fila Total mensual y días que faltan del mes.
- `monthly-sales-kpis.tsx`: Venta a la fecha (con la meta), Cumplimiento,
  Valor pendiente y Venta diaria necesaria (pendiente ÷ días que faltan,
  contando hoy). Reemplaza la tarjeta suelta "Cumplimiento hasta la fecha".
- Nueva gráfica compartida `components/charts/goal-reach-chart.tsx`
  (shadcn, real en café y meta en gris, valores encima, alcance en el
  tooltip). La usan Venta mensual y Tráfico de tiendas; se borraron
  `features/sales-goals/components/sales-reach-chart.tsx` y
  `features/goals/components/store-reach-chart.tsx`.
- `monthly-sales-store-table.tsx`: la tabla sobre DataTable con los mismos
  encabezados del Excel, alcance con barrita y la fila Total mensual.
- Tour con los pasos nuevos.

## Resultado final
Encabezado compacto, 4 tarjetas, alcance por tienda y venta por tienda.
