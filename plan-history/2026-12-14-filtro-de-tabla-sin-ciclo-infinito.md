# Filtro de tabla sin ciclo infinito (Comparación de productos)

## Objetivo

Corregir el error "This page couldn't load" (React #185, "Maximum update depth exceeded") al escribir en el filtro de producto de Productos → Comparación.

## Cambios realizados

- `design-system/components/data-table.tsx`: `onFilteredRowsChange` solo se llama cuando las filas filtradas de verdad cambian (mismas filas en el mismo orden = no avisa), comparando con lo último que se avisó.

## Razones del cambio

Con un filtro activo, la tabla calculaba un arreglo nuevo de filas en cada render (las columnas de `ProductComparisonTable` se crean en cada render) y avisaba a la pantalla, que guardaba lo filtrado en su estado y volvía a renderizar: un ciclo sin fin. Corregirlo en `DataTable` protege también a Movimientos, Kardex y Conteo, que usan el mismo aviso.

## Resultado final

Reproducido con la API simulada (con la versión anterior sale "Maximum update depth exceeded" al escribir "roca") y verificado que con el cambio filtra sin errores. tsc y eslint sin errores.
