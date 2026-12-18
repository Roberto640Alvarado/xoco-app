# Ventas › Resumen: mismo diseño que Visitas

## Objetivo
Aplicar en Ventas › Resumen el diseño de Visitas.

## Cambios realizados
- `SalesFiltersBar guide="inline"`.
- Las cuatro tarjetas pasan a `KpiCard` con una línea de contexto: órdenes
  y días con ventas, % de IVA sobre los ingresos, "Ingresos sin IVA" y
  "Por orden".
- La card de la gráfica de Visitas se generalizó en
  `features/sales/components/daily-trend-card.tsx` (`DailyTrendCard`:
  métrica, formato, título, ícono y promedio). La usan Visitas y Resumen;
  se borró `features/visits/components/visits-trend-card.tsx` y
  `components/charts/daily-trend-chart.tsx` (ya sin uso).
- Nueva `daily-sales-table.tsx`: Detalle por día (fecha con "Mejor día" /
  "Hoy", día, órdenes, ingresos brutos, IVA, netos y venta promedio), orden
  Recientes / Más venta / Menos venta, DataTable con paginación y tarjetas en
  móvil. Reemplaza el "Ver tabla" escondido.
- `day-date-cell.tsx`: la celda de fecha compartida con la tabla de Visitas.
- Tour con el paso de la tabla.

## Resultado final
Encabezado compacto, 4 tarjetas, ventas por día con promedio y la tabla por día.
