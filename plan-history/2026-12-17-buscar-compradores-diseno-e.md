# Buscar compradores: mismo diseño que las demás

## Objetivo
Aplicar en Mayoreo › Buscar compradores el diseño de las pantallas
rediseñadas.

## Cambios realizados
- `ReportHeader guide="inline"` con solo el rango de fechas y Exportar.
- El buscador baja a una card "Compradores" (ícono, título, descripción con
  la cantidad de resultados y el total) con una caja de búsqueda grande.
- Resultados en `DataTable` (paginación, tarjetas en móvil): el comprador
  en grande con su empresa matriz debajo (se quita la razón social repetida
  del nombre), Facturas, Ingresos y la columna nueva "% de los resultados".
- Estados vacíos con ícono: "Escribe para buscar" y "Sin resultados".
- Tour ajustado. El Excel exporta lo mismo que antes.
