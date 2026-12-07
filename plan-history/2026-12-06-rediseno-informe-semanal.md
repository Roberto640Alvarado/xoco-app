# Rediseño visual de la Pizarra semanal y el Informe semanal

## Objetivo

Que el informe semanal se entienda de un vistazo, tanto para Admin/Finanzas (Pizarra semanal) como para la tienda (Informe semanal), y corregir la gráfica de pagos, donde no se distinguía qué parte era cada medio de pago.

## Cambios realizados

### Sistema de diseño (`design-system/components/`)

- `TrendStat` (nuevo): número grande con una frase de cambio ("12% más que la semana pasada") y el valor anterior.
- `SplitBar` (nuevo): reemplaza el pastel de pagos. Una barra partida y debajo cada parte con su color, nombre, monto y %, más el total. Se acomoda según el ancho real del contenedor (container queries).
- `RankedBarList` (nuevo): productos más vendidos con posición, barra proporcional, unidades y monto.
- `InsightList` (nuevo): "Lo más importante" en frases cortas con tono (bien / a cuidar / dato), con ícono y texto, no solo color.
- `GoalProgress` (rehecho): % grande, rayita de "dónde deberías ir hoy" (`expectedPercent`), frase "Vas al ritmo / Vas atrás" y cuánto falta por día (`remaining`). Las etiquetas ya no se cortan.
- `AiChartView`: el pastel de Xoco IA ahora es dona con etiqueta y leyenda que dicen nombre, monto y %.
- Catálogo (`showcase.tsx`) y `README.md` actualizados con los nuevos componentes.

### Informe semanal (`features/weekly-reports/`)

- `lib/week-insights.ts` (nuevo): arma las conclusiones (venta arriba/abajo, clientes contra ticket, mejor día, producto estrella, ritmo de la meta) y el ritmo esperado del mes.
- `weekly-kpis.tsx`: resumen con 3 `TrendStat` + "Lo más importante"; botón "Ver metas, gráficas y productos" para el detalle (metas, venta por día, "Cómo pagaron los clientes" y productos más vendidos).
- `kpis-to-visuals.ts`: solo queda la gráfica de venta por día y el texto para copiar.
- Pizarra (admin):
  - `store-status-chips.tsx` (nuevo) reemplaza el selector de tienda: chips con el estado de cada informe y "X de N publicadas" con barra. Se borró `store-status-select.tsx`.
  - `board-editor-section.tsx`: tarjeta de estado con pasos (Revisa los números → Escribe el informe → Publícalo a la tienda), qué sigue en una frase, guardado y acciones; debajo "Así le fue a {tienda}" (detalle cerrado por defecto) y "Lo que verá la tienda" con el editor.
- Vista de la tienda (vendedor): semanas como chips arriba ("Esta semana", "Semana pasada"), encabezado de la semana, "Así le fue a tu tienda" con el detalle abierto y "Mensaje del equipo" con lo que escribieron Admin y Finanzas.
- Tour guiado (`features/page-guide/content.ts`): pasos nuevos para las tiendas (`weekly-stores`) y textos actualizados.

## Razones del cambio

- La gráfica de pagos usaba dos tonos de café sin etiquetas visibles: no se sabía qué era efectivo y qué tarjeta. Con pocas partes, una barra partida con nombre, monto y % se lee sin depender del color.
- Los números solos no dicen si la semana fue buena: las frases de cambio, las conclusiones y el ritmo de la meta lo dicen directo.
- El admin necesita saber qué tienda le falta y qué sigue; la tienda necesita ver primero cómo le fue y luego el mensaje.

## Resultado final

- `tsc` y `next build` sin errores; ESLint limpio en lo tocado (solo queda el error preexistente de `design-system/showcase.tsx`, `Date.now()` durante el render).
- Probado en el navegador con una API simulada: Pizarra (escritorio, detalle abierto y publicado) y vista del vendedor (escritorio y celular).
- No se tocó la API: usa los mismos datos de la primera versión.

## Ajuste: tipos de tarjeta en "Cómo pagaron los clientes"

- API (`xoco-api`): `paymentMix.methods` en los números de la semana, con cada método de pago de Odoo (Efectivo, POS BAC, POS CUSCATLAN, Pedidos YA…): nombre, si es efectivo, monto, cantidad de pagos y % del total. Sale del mismo `findPaymentMethodsSummary` que usa "Venta por método de pago". Prueba actualizada.
- Panel: debajo de la barra Efectivo / Tarjetas y otros medios va "Por método de pago" con cada método (etiqueta Efectivo o Tarjeta / otro, monto, %, pagos). `RankedBarList` ganó `showRank`, `color` y `tag`.
- Los informes publicados antes de este cambio no traen el desglose: se ven como antes hasta que se vuelvan a publicar.
