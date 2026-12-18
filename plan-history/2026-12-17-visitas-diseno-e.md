# Visitas: diseño E (tarjetas, área con promedio y tabla diaria)

## Objetivo
Aplicar en Tráfico › Visitas la variación E del lienzo "Encabezado de
Visitas — variaciones": cuatro tarjetas de indicadores, la gráfica de área
con la línea del promedio y selector Área / Barras, y una tabla diaria
paginada que compara cada día contra el promedio.

## Cambios realizados
- Nuevo `design-system/components/kpi-card.tsx` (README y showcase).
- `lib/format.ts`: `formatWeekdayShort`, `formatWeekdayLong`, `formatDayMonth`.
- Nueva feature `features/visits/`:
  - `lib/visits-summary.ts`: total, días con ventas, promedio, mejor día y
    últimos 7 días contra los 7 anteriores (solo días con órdenes).
  - `components/visits-kpis.tsx` y `components/visits-daily-table.tsx`
    (sobre `DataTable`, con filtro por día de la semana y paginación).
- `components/charts/daily-trend-chart.tsx`: props opcionales `average`
  (línea punteada), `chartTypeToggle` (Área / Barras), `showTable` y
  `tourId`. Sin ellas, las demás pantallas se ven igual que antes.
- `app/dashboard/visitas/page.tsx` arma la vista nueva.
- `features/page-guide/content.ts`: el tour de Visitas suma el paso de la tabla.

## Razones del cambio
Las dos tarjetas anteriores solo daban total y promedio; la tabla estaba
escondida en "Ver tabla" y sin contexto. Ahora se ve el mejor día, la
tendencia de la última semana y qué días quedan arriba o abajo del promedio.

## Resultado final
Visitas queda con encabezado compacto, 4 tarjetas, gráfica con promedio y
tabla diaria. El promedio y las tarjetas ignoran los días en cero.

## Ajuste: tabla "Detalle por día" más clara
- Encabezado con ícono, título y una frase que dice contra qué promedio se compara.
- Resumen: cuántos días quedaron arriba y abajo del promedio.
- Orden: Recientes / Más visitas / Menos visitas.
- Fecha con el día de la semana debajo y marcas "Mejor día" y "Hoy · en curso".
- "Contra el promedio" en palabras ("16 arriba · 15%", "En el promedio", "Sin
  ventas") con flecha, más la barra centrada en pantallas grandes.
- En móvil la tabla se vuelve tarjetas (DataTable) y la barra se oculta.

## Ajuste 2: tabla simple
Se quitaron la columna "Contra el promedio" y los chips de días arriba/abajo
del promedio (no se entendían). Queda la card con título y descripción, la
tabla (Fecha con día de la semana y Órdenes) y el pie con el total, filas por
página y la paginación.

## Ajuste 3: tabla con más contexto
Con solo fecha y órdenes la tabla se veía vacía. Ahora las filas son de una
línea y tienen: Fecha (con "Mejor día" / "Hoy"), Día, Visitas con una barra
(llena = el día con más órdenes del rango), Venta en caja y Ticket promedio
(venta en caja / órdenes). Sale de la misma serie /sales/daily-summary.

## Ajuste 4: gráfica con shadcn y nuevo ícono de Excel
- Se agregó `components/ui/chart.tsx` (ChartContainer, ChartTooltip y
  ChartTooltipContent de shadcn/ui, versión para Recharts 3).
- Nueva `features/visits/components/visits-trend-card.tsx`: misma card que la
  tabla (ícono, título y descripción, selector Área / Barras), tooltip de
  shadcn con la fecha completa, línea del promedio con su etiqueta arriba a
  la izquierda y un pie con el rango. Hoy sin órdenes no se dibuja (la línea
  ya no cae a cero).
- `DailyTrendChart` volvió a como estaba: Visitas ya no lo usa.
- `components/ui/excel-icon.tsx`: ícono "file_type_excel" de vscode-icons
  (MIT) en el botón Exportar de todas las pantallas.
