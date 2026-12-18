# Xoco IA › Gasto: mismo diseño que las demás

## Objetivo
Aplicar en Xoco IA › Gasto el diseño de las pantallas rediseñadas.

## Cambios realizados
- Nuevo `design-system/components/card-heading.tsx` (`CardHeading`): el
  encabezado de las cards de contenido (ícono en recuadro gris, título,
  frase y controles). README actualizado.
- Las cuatro tarjetas (Gasto, Consultas, Promedio, Tokens) pasan a `KpiCard`
  (Consultas en ámbar si hubo errores).
- "Gasto por día" con `ChartContainer` de shadcn: barras apiladas por IA con
  borde de la card entre segmentos, tooltip de shadcn con ícono de cada IA.
- "Por IA", "Historial de llaves", "Por usuario" y "Registro de consultas"
  usan `CardHeading` con su descripción.
- Filtros (modal), lógica y tabla del registro sin cambios.
