# Cierre del mes: mismo diseño que las demás

## Objetivo
Aplicar en Xocolatísimo › Cierre del mes el diseño de las pantallas
rediseñadas.

## Cambios realizados
- `ReportHeader guide="inline"`.
- Las tres tablas de una sola fila pasan a tres cards lado a lado
  (`MonthCloseSectionCard`): Tráfico, Venta y Ticket promedio, cada una con
  el cierre en grande, el cambio contra el mes anterior (pastilla con flecha
  y signo) y la barra de alcance de la meta.
- Nueva `month-close-summary-table.tsx`: "Resumen del cierre", una tabla con
  las tres filas y las mismas columnas de la hoja del Excel.
- Tour con el paso de la tabla. El Excel exporta lo mismo que antes.
