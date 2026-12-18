# Inventario › Movimientos con el diseño de los reportes

## Objetivo
Mismo diseño que Conteo y Solicitudes.

## Cambios realizados
- Encabezado: tienda, Pendientes de todas las tiendas, Registrar movimiento, Exportar y los íconos de tour/ⓘ (`InventoryGuideBar variant="inline"`; "movimientos" entra en `INLINE_PAGES`).
- (Se probaron tarjetas de indicadores y se quitaron a pedido del usuario.)
- La tabla va en una card con `CardHeading` ("Movimientos de <tienda>" o "Pendientes de todas las tiendas"); `MovementsTable` acepta `className` y el error queda dentro de la card.

## Razones del cambio
Consistencia y ver de un vistazo qué falta revisar.

## Resultado final
Encabezado → 4 tarjetas → card de la tabla. Registrar, confirmar, rechazar y exportar no cambian.

## Ajuste
"Pendientes de todas las tiendas" salió del encabezado: ahora es un selector arriba de la tabla (`<tienda>` / "Pendientes de todas", solo Admin y Finanzas). El selector de tienda queda siempre visible; elegir una tienda vuelve a su vista. "Registrar movimiento" ya no se desactiva en la vista de pendientes.

## Ajuste: filtro por fecha
- `DateRangeFilter` en el encabezado (por defecto "Todo este año", igual que Solicitudes). Filtra en el cliente por el día del movimiento en El Salvador; aplica a la tienda y a "Pendientes de todas". La tabla y el Excel respetan el rango.
- Con un control más, el encabezado pone el título arriba y los controles abajo hasta `2xl` para que no se aplaste el título.
- Mensaje vacío propio: "No hay movimientos en este rango de fechas."

## Ajuste: acomodo de controles
El rango de fechas pasó del encabezado a la card de la tabla, junto al selector tienda / "Pendientes de todas" (son filtros de lo que se ve). El encabezado queda con tienda, Registrar movimiento, Exportar y ayuda, en una fila desde `xl`.
