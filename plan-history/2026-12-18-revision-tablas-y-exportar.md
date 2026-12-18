# Revisión de tablas, filtros y exportaciones

## Objetivo
Revisar en todas las secciones: que los filtros de las tablas funcionen sin romperse, que Exportar respete lo filtrado y que traiga todas las páginas.

## Lo que ya estaba bien
- `DataTable` filtra y pagina en el cliente; `onFilteredRowsChange` avisa las filas filtradas de TODAS las páginas. Conteo, Movimientos, Registro y Comparación exportan eso (filtros de columna + buscador/fechas/tienda).
- Tickets › Órdenes (paginada por la API): `fetchAllPosTickets` recorre todas las páginas con los mismos filtros (rango, tienda, búsqueda y orden).
- Kardex exporta lo visible (movimiento, categoría y búsqueda). Movimientos de la API sin tope.
- Tablas sin filtros de columna (Resumen, Visitas, metas, diarios, cierre) exportan el arreglo completo, no la página.

## Problemas corregidos
- `DataTable`: un dato vacío/null o numérico de la API en una columna filtrable podía tumbar el filtro (`normalize` sobre null). Ahora se convierte a texto de forma segura (texto y lista).
- Conteo: con el filtro "Conteo físico = Nunca contados / Sin escribir", al escribir el primer número la fila desaparecía y perdía el foco. El filtro ahora usa lo guardado: Nunca contados / Ya contados / Por receta.
- Buscar compradores: exportaba solo los 30 de pantalla; ahora pide todos los que coinciden (hasta 1000) con Resumen, #, ingresos redondeados y %.
- Redondeo y unidades claras en Resumen (+ ticket promedio), Visitas (+ venta y ticket), Formas de pago (+ % del total), Venta mensual, Ticket promedio, Ventas mayoreo, Tráfico de tiendas, Cierre del mes, Ticket detallado (+ órdenes) y Venta diaria. El "Alcance" y el crecimiento salían como fracción (0.75): ahora "Alcance %" = 75.
- Nombre del archivo con la tienda en Resumen, Visitas y Formas de pago.
- `lib/export-helpers.ts`: `pctOf` y `money`.
