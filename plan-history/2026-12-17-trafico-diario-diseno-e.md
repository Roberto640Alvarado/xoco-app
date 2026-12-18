# Tráfico diario: mismo diseño que Visitas

## Objetivo
Aplicar en Tráfico › Tráfico diario el diseño de Visitas y Tráfico de
tiendas: encabezado con tour compacto, tarjetas, gráficas con shadcn y una
tabla en card con título, descripción y pie.

## Cambios realizados
- `ReportHeader guide="inline"`.
- `lib/month-traffic-stats.ts`: total, promedio por día con ventas y mejor día.
- `daily-traffic-kpis.tsx`: Visitas a la fecha, Alcance de meta, Promedio
  por día (contra el mes anterior, verde/ámbar con flecha) y Mejor día del
  mes. Reemplaza las tres StatTile.
- `daily-traffic-comparison-chart.tsx` con `ChartContainer`: el mes elegido
  en el color de la marca y el anterior en gris punteado (referencia).
- `store-daily-traffic-chart.tsx` con `ChartContainer`: una línea por
  tienda con una paleta validada con la skill de dataviz para claro y
  oscuro (cacao, azul, aqua, ámbar, magenta), leyenda y tooltip de shadcn.
- `daily-traffic-table.tsx`: las tres tablas separadas pasan a una sola
  "Día por día" (fila = número de día; columnas = el mes elegido y los dos
  anteriores, con el total en cada encabezado y el día de la semana en cada
  celda), sobre `DataTable` con paginación y vista de tarjetas en móvil.
- Tour con los pasos nuevos.

## Razones del cambio
Consistencia entre las pantallas de Tráfico y menos espacio perdido: las
tres tablas angostas pasaron a una sola comparativa.

## Resultado final
Encabezado, tarjetas, comparación mes contra mes, comportamiento por tienda
y la tabla día por día. El Excel exporta lo mismo que antes.

## Ajuste: tablas separadas
A pedido del usuario se volvió a las tres tablas separadas (una por mes,
lado a lado, arriba de las gráficas como antes), solo con la card nueva:
ícono, mes y total de órdenes.
