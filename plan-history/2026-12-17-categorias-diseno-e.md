# Categorías: mismo diseño que Mejores productos

## Objetivo
Aplicar en Productos › Categorías el diseño de las pantallas rediseñadas.

## Cambios realizados
- `SalesFiltersBar guide="inline"`; "Por dinero / Por unidad" y el nuevo
  selector "Top N por categoría" (5 a 50, antes un input numérico) suben a
  la fila de controles del encabezado, junto a Exportar.
- Cada categoría es una `ProductRankingCard` (ícono, título, descripción,
  Gráfica / Tabla, gráfica de shadcn), en dos columnas desde `lg`.
- `ProductRankingCard` ahora recibe el valor y el dato secundario ya
  formateados (`valueText`, `secondaryText`, `secondaryLabel`) y el Top es
  opcional: así sirve para unidades, Kg y dinero, y para productos que
  mezclan piezas y Kg. Mejores productos se ajustó a esa forma.
- Se borró `components/charts/category-top-products-chart.tsx` (sin uso).
- Tour actualizado.

## Resultado final
Encabezado compacto con el orden y el Top, y una card por categoría.

## Ajuste: encabezado menos saturado
"Por dinero / Por unidad" y "Top N" salen del encabezado a una barra propia
encima de las cards (con el número de categorías a la izquierda). El
encabezado queda con fechas, tienda, Exportar y la ayuda.
