# Productos: revisión de los Excel

## Objetivo
Que Mejores productos, Categorías y Comparación exporten datos completos, redondeados y con contexto.

## Problemas encontrados
- Mejores productos y Categorías exportaban solo el Top que se veía en pantalla (10 por defecto), no todos los productos.
- Ingresos y Kg sin redondear (posibles residuos de punto flotante).
- Ningún archivo decía período ni tienda; el nombre del archivo tampoco.
- Categorías exportaba la unidad cruda ("unidad"/"kg") y no tenía totales por categoría.
- Comparación no tenía % de cambio ni el cambio en el Resumen.

## Cambios realizados
- `lib/export-helpers.ts`: `round2`, `round3`, `sharePct`, `changePct` ("Nuevo" si antes fue 0), `formatRange`, `infoRows`, `storeLabel`, `fileSlug`.
- Mejores productos: al exportar pide todos los productos del rango. Hojas: Resumen (período, tienda, totales), Por unidades (#, unidades, ingresos, precio promedio, % de ingresos) y A granel (#, Kg, ingresos, precio por Kg, %). Los menos vendidos son el final de cada lista.
- Categorías: pide todos los productos por categoría. Hojas: Resumen, Categorías (productos, ingresos, % del total), Todos los productos (con columna Categoría) y una hoja por categoría (#, ingresos, cantidad, unidad u/Kg, % de la categoría).
- Comparación: Resumen con tienda, períodos con fechas, cambio y cambio %; Productos con # y cambio % en unidades e ingresos, mismo orden y filtros que la tabla.
- Los tres archivos llevan la tienda en el nombre (ej. `mejores-productos-centrika-2026-12-18.xlsx`).
