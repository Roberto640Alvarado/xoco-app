# Comparación de productos: mismo diseño que las demás

## Objetivo
Aplicar en Productos › Comparación el diseño de Visitas, Tráfico y Mejores
productos.

## Cambios realizados
- `ReportHeader guide="inline"`.
- Las tres tarjetas de totales (`ComparisonStat`) se mantienen; el período B
  ahora es gris en todos lados (`lib/chart-colors.ts`), igual que en la
  gráfica.
- Nueva `product-comparison-chart-card.tsx` con `ChartContainer` de shadcn:
  card con ícono, título y descripción; los controles (Unidades / Ingresos,
  orden y "Top N", antes un input numérico) van en la misma fila del título;
  leyenda, tooltip con el cambio y barras A (café) / B (gris).
- "Todos los productos" pasa a la card con ícono, título y descripción, con
  la tabla (DataTable) y su pie.
- Se borró `components/charts/product-comparison-chart.tsx` (sin uso).
- Tour: "azul" → "café" y el Top.

## Resultado final
Encabezado compacto, totales, gráfica y tabla con el mismo estilo de card.

## Ajuste: la ayuda no baja sola de línea
En `ReportHeader guide="inline"` los controles van en su propio contenedor
que puede partir en dos filas, y el tour y la ⓘ quedan fijos al final de la
primera fila (antes, si no cabían, bajaban solos con la línea separadora).
Aplica a todas las pantallas que usan el encabezado compacto.
