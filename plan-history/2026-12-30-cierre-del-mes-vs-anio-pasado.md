# Cierre del mes: comparación contra el mismo mes del año pasado

## Objetivo
Don Mario pidió agregar al Cierre del mes la comparación contra el mismo mes del año pasado (ej. Diciembre 2026 vs Diciembre 2025).

## Cambios realizados
- `features/cierre-mes/lib/aggregate.ts`:
  - `MonthCloseSection` gana `lastYearTotal` y `yearGrowthPercent`, y `buildSection` recibe el total del año pasado.
  - Nuevo `averageTicketOrNull`: promedia el ticket solo entre las tiendas que vendieron.
- `month-close-view.tsx`: pide `/goals/summary`, `/sales-goals/summary` y `/ticket-goals/summary` también para el mismo mes del año anterior. Los reales salen de Odoo aunque ese mes no tuviera metas; verificado con Diciembre 2025. El Excel exportado incluye las dos columnas nuevas.
- `month-close-section.tsx`: cada tarjeta muestra, debajo del cierre, "vs Noviembre" y "vs Diciembre 2025", cada uno con su indicador de crecimiento.
- `month-close-summary-table.tsx`: columnas nuevas "Diciembre 2025" y "Crecimiento o decrecimiento vs Diciembre 2025".
- `growth-chip.tsx`: el indicador de crecimiento queda en un componente que usan las tarjetas y la tabla.
- `page-guide/content.ts`: textos de ayuda actualizados.

## Razones del cambio
Sin tocar xoco-api: se reutilizan las mismas consultas de metas, como ya hacía el módulo para el mes anterior. En el ticket promedio, una tienda que no vendió ese mes (Sucursal Escalón en Diciembre 2025) trae ticket 0, y el promedio simple entre tiendas lo bajaba sin razón. Por eso las tiendas sin ventas no cuentan. Esto también aplica al mes actual y al anterior; solo cambia algo si una tienda no vendió en todo el mes.

## Resultado final
tsc limpio y eslint sin avisos en `features/cierre-mes`. Sin cambios en la API.
