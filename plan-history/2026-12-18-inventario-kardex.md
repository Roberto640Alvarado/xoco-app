# Inventario › Kardex con el diseño de los reportes

## Objetivo
Mismo diseño que el resto de Inventario.

## Cambios realizados
- Un solo encabezado (antes eran dos cards): título "Kardex" con el período, tienda, fechas, PDF, Excel y los íconos de tour/ⓘ ("kardex" entra en `INLINE_PAGES`). Se conservan los anclajes del tour (`kardex-filters`, `kardex-download`).
- Las 4 `StatTile` pasan a `KpiCard`: Con movimiento (de N productos), Entró, Salió y Sin conteo físico (ámbar si hay).
- La lista va en una card "Productos de <tienda>" con `CardHeading`; el selector Con movimientos / Todos (ahora `SegmentedControl`) a la derecha del título; buscador y categoría en una franja gris; la leyenda debajo; carga, vacío y "sin coincidencias" dentro de la card.

## Resultado final
Encabezado → 4 tarjetas → aviso de sin conteo (si aplica) → card con la lista por categoría. PDF y Excel respetan los mismos filtros.
