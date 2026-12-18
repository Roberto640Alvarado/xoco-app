# Inventario › Solicitudes con el diseño de los reportes

## Objetivo
Mismo diseño que Conteo y los reportes: encabezado con tour e info, tarjetas de indicadores y el tablero dentro de una card.

## Cambios realizados
- Encabezado: fechas, tienda, Nueva solicitud y los íconos de tour/ⓘ (`InventoryGuideBar variant="inline"`); la card de tour del layout ya no sale en Solicitudes (`INLINE_PAGES`).
- `RequestsKpis` + `lib/requests-summary.ts`: Solicitudes (recibidas/canceladas), Abiertas (cuántas esperan algo de ti para Tienda y Planta), Despacho completo (% sin faltantes) y Tiempo de entrega (promedio de pedida a recibida). Siguen los filtros de fecha, tienda y pestañas.
- Tablero en una card con `CardHeading`; pestañas de tienda/dirección y chips de estado dentro de la card.

## Razones del cambio
Consistencia visual y dar de un vistazo cómo va el abastecimiento.

## Resultado final
Encabezado → 4 tarjetas → card del tablero. Las tarjetas de cada solicitud, el detalle y los diálogos no cambian.
