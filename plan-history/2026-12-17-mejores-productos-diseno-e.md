# Mejores productos: mismo diseño que Visitas

## Objetivo
Aplicar en Productos › Mejores productos el diseño de las pantallas de
Tráfico: encabezado con tour compacto, tarjetas y rankings en cards con
gráfica de shadcn.

## Cambios realizados
- `SalesFiltersBar guide="inline"`.
- `features/sales/components/product-ranking-kpis.tsx`: producto más vendido,
  unidades del top, ingresos del top y producto a granel más vendido.
- `features/sales/components/product-ranking-card.tsx`: una sola card para
  los cuatro rankings (unidades o Kg): ícono, título, descripción, cambio
  Gráfica / Tabla y selector "Top 5 a 50" (antes un input numérico). La
  gráfica usa `ChartContainer` de shadcn, barras horizontales de un color.
- Página: Más / Menos vendidos lado a lado y, debajo, A granel más / menos
  vendidos lado a lado (una columna en móvil).
- Se borraron `components/charts/product-ranking-chart.tsx` y
  `product-weight-ranking-chart.tsx` (solo los usaba esta pantalla).
- Tour con los pasos nuevos.

## Razones del cambio
Consistencia con Tráfico; las dos gráficas casi idénticas pasan a un solo
componente.

## Resultado final
Encabezado, 4 tarjetas y 4 rankings en dos filas de dos. El Excel exporta lo
mismo que antes.

## Ajuste: sin tarjetas
A pedido del usuario se quitaron las tarjetas de indicadores (no estaban en
la pantalla original). Queda el encabezado y los cuatro rankings.
