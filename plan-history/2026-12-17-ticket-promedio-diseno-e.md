# Ticket promedio: mismo diseño que Venta mensual

## Objetivo
Aplicar en Tickets › Ticket promedio el diseño de Venta mensual.

## Cambios realizados
- `ReportHeader guide="inline"`.
- `lib/ticket-goals-average.ts`: la fila "Promedio" (promedio simple entre
  tiendas, como en el Excel; antes inline).
- `average-ticket-kpis.tsx`: Ticket promedio (con la meta), Cumplimiento,
  Diferencia contra la meta (verde/ámbar con flecha) y Tiendas en meta
  ("3 de 4"). Reemplaza la tarjeta suelta "Cumplimiento hasta la fecha".
- "Ticket contra meta por tienda" usa `GoalReachChart` (shadcn); se borró
  `ticket-reach-chart.tsx`.
- `average-ticket-store-table.tsx`: DataTable con Tienda, el mes, Meta,
  Diferencia (pastilla con flecha y signo) y la columna nueva
  Cumplimiento; fila Promedio al final.
- Tour con los pasos nuevos.
