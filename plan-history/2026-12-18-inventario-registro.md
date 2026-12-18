# Inventario › Registro con el diseño de los reportes

## Objetivo
Mismo diseño que Conteo, Solicitudes y Movimientos (sin tarjetas de indicadores).

## Cambios realizados
- `LedgerHeader`: encabezado con ícono, título "Registro" y frase (antes era solo una fila de filtros); lleva tienda, fechas, Exportar y los íconos de tour/ⓘ ("registro" entra en `INLINE_PAGES`).
- La tabla va en una card "Línea de tiempo de <tienda>" con `CardHeading`; los filtros de producto y tipo pasaron a la derecha de ese título.
- Tour: el paso de filtros ahora explica que producto y tipo están sobre la tabla.

## Resultado final
Encabezado → card de la tabla. La exportación respeta los mismos filtros que antes.

## Ajuste
El filtro de producto (un `Select`) cortaba los nombres largos. Se cambió por `ProductFilterSelect` (nuevo en el design system, con README y showcase): botón del ancho de un select con el nombre completo al pasar el mouse, y una lista más ancha con buscador, agrupada por categoría y con los nombres completos en varias líneas.
