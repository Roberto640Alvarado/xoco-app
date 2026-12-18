# Tráfico de tiendas: mismo diseño que Visitas

## Objetivo
Llevar a Tráfico › Tráfico de tiendas el diseño aplicado en Visitas:
encabezado con tour compacto, tarjetas de indicadores, gráfica con shadcn y
tabla en card con título, descripción y pie.

## Cambios realizados
- `ReportHeader guide="inline"`: sin la card del tour.
- `features/goals/lib/traffic-goals-totals.ts`: fila "Total mensual" (antes
  inline en el componente) y días restantes del mes.
- `traffic-goals-kpis.tsx`: Visitas a la fecha, Alcance a la fecha,
  Proyección de cierre (verde/ámbar según llegue a la meta) y Visitas
  diarias necesarias. Reemplaza la tarjeta suelta "Cumplimiento de meta".
- `store-reach-chart.tsx` con `ChartContainer` de shadcn: card con ícono,
  leyenda, tooltip con el alcance y los valores encima de las barras. La
  meta va en gris (referencia) y Visitas en el color de la marca.
- `traffic-goals-store-table.tsx`: la tabla sobre `DataTable` (en móvil,
  tarjetas), con los mismos encabezados del Excel, alcance con barrita y la
  fila Total mensual resaltada al final.
- Tour: pasos para las cifras, la gráfica y la tabla.

## Razones del cambio
Consistencia con Visitas y lectura más rápida del avance del mes.

## Resultado final
Mismo orden que Visitas: encabezado, tarjetas, gráfica y tabla. El total de
"Visitas diarias necesarias" ahora es la suma de lo que necesita cada tienda
por día (antes repetía las visitas faltantes).
