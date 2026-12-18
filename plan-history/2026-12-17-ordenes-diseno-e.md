# Órdenes: mismo diseño que las demás

## Objetivo
Aplicar en Tickets › Órdenes el diseño de las pantallas rediseñadas.

## Cambios realizados
- `ReportHeader guide="inline"`.
- Las tres tarjetas (Órdenes, Venta total, Ticket promedio) pasan a
  `KpiCard` con una línea de contexto.
- La lista deja el `Panel` por la card con ícono, título y descripción del
  resto de pantallas; la búsqueda y el orden quedan a la derecha (debajo en
  pantallas angostas). La lista, el detalle y la paginación no cambian.
