# Ticket detallado: mismo diseño que Tráfico diario / Venta diaria

## Objetivo
Aplicar en Tickets › Ticket detallado el diseño de Tráfico diario.

## Cambios realizados
- `ReportHeader guide="inline"`.
- `lib/month-ticket-stats.ts` y `daily-ticket-kpis.tsx`: Ticket a la fecha
  (con la meta), Alcance de meta (con la diferencia en $), cambio contra el
  mes anterior (ticket ponderado: venta / órdenes) y Mejor ticket del mes.
  Reemplaza las tres StatTile.
- `daily-ticket-comparison-chart.tsx` y `store-daily-ticket-chart.tsx` con
  `ChartContainer` de shadcn (líneas; mes reciente en café y el anterior en
  gris punteado; tiendas con `STORE_COLORS`). Un día sin órdenes queda vacío.
- Las tres tablas por mes se quedan separadas, con la card nueva (ícono,
  mes y "Promedio del mes"), al final como en Tráfico diario.
- Tour con los pasos nuevos.
