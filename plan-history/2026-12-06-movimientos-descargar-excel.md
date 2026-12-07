# Movimientos: descargar Excel con los filtros

## Objetivo

Agregar en Inventario → Movimientos un botón "Exportar" que baje exactamente lo que se ve con los filtros aplicados, de todas las páginas.

## Cambios realizados

- `InventoryMovementsView`: botón "Exportar" (`ExportExcelButton`) en la tarjeta de arriba. Archivo `movimientos-{tienda}-{fecha}.xlsx` (o `movimientos-pendientes-todas-las-tiendas-…` en la bandeja de todas las tiendas). Se desactiva si no hay filas.
- `MovementsTable` pasa a `DataTable` el aviso `onFilteredRowsChange`: la vista recibe las filas que quedan tras los filtros de columna (fecha, producto, motivo, estado), de todas las páginas, no solo la visible.
- `lib/movements-export.ts` (nuevo): arma la hoja con Fecha y hora, Tienda (en la bandeja de todas), Producto, Motivo, Cantidad con signo (entradas +, lo demás −), Estado, Nota, Registrado por, Rol, Confirmado / rechazado por, Fecha de resolución y Motivo del rechazo.
- Las etiquetas de motivo, estado y rol se reutilizan de `movements-table.tsx` (ahora exportadas).

## Razones del cambio

Igual que en Registro: lo que se descarga debe ser lo que se está viendo, sin perder filas de otras páginas.

## Resultado final

- `tsc` y ESLint sin errores.
- Probado en el navegador con 37 movimientos (4 páginas): sin filtros bajan las 37; con Motivo = Merma bajan solo las 9 mermas.

## Ajuste: un solo botón para registrar

- Se quitó "Registrar entrada": "Registrar movimiento" ya deja elegir Entrada, Merma, Regalía o Degustación, así que los dos botones hacían lo mismo.
- Tour guiado y guía de Inventario actualizados (sin el paso de "Registrar entrada"; el de "Registrar movimiento" explica las cuatro opciones).
