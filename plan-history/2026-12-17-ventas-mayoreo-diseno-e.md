# Ventas mayoreo: mismo diseño que Venta mensual

## Objetivo
Aplicar en Mayoreo › Ventas mayoreo el diseño de Venta mensual.

## Cambios realizados
- `ReportHeader guide="inline"`.
- `lib/wholesale-totals.ts`: fila Total mayoreo (antes inline).
- `wholesale-kpis.tsx`: Venta a la fecha (con la meta), Cumplimiento, Valor
  pendiente y el cambio contra el mes anterior (verde/ámbar con flecha).
  Reemplaza la tarjeta suelta "Cumplimiento hasta la fecha".
- "Alcance de meta por cliente" usa `GoalReachChart` (shadcn, compartida con
  Venta mensual y Tráfico de tiendas); se borró `wholesale-reach-chart.tsx`.
- `wholesale-month-comparison-chart.tsx` con `ChartContainer`: mes elegido
  en café y el anterior en gris, valores encima.
- `wholesale-client-table.tsx`: tabla por cliente sobre DataTable con los
  mismos encabezados, alcance con barrita y Total mayoreo al final.
- Por comprador: una card por cliente (ícono, título, compradores y total),
  tabla con montos alineados y la columna nueva "% del cliente"; dos
  columnas desde `xl`.
- Tour con los pasos nuevos.

## Resultado final
Encabezado, tarjetas, alcance por cliente, mes contra mes, venta por cliente
y el desglose por comprador. El Excel exporta lo mismo que antes.

## Ajuste: por sucursal, una card debajo de la otra
Las cards de cada cliente van apiladas (no en dos columnas). Se habla de
"sucursal" en vez de "comprador" y se muestra solo el nombre de la sucursal
(se quita la razón social "Calleja S.A. de C.V., "; el nombre completo queda
en el tooltip y en el Excel).
