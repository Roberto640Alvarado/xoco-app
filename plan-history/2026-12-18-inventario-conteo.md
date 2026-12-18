# Inventario › Conteo con el diseño de los reportes

## Objetivo
Llevar Conteo al mismo diseño de Visitas/Ventas: encabezado compacto con tour e info, tarjetas de indicadores y la tabla dentro de una card con título.

## Cambios realizados
- `InventoryGuideBar` acepta `variant="inline"` (brújula + ⓘ con `TourGuideActions`). Conteo lo usa en su encabezado; antes no tenía tour visible.
- Nuevo `InventoryKpis` + `lib/inventory-summary.ts`: Productos (categorías y por receta), Contados (% del catálogo), Sin contar y Último conteo (fecha, hora y quién).
- `InventoryTable`: card con `CardHeading` ("Productos de <tienda>"); Guardar cambios y los avisos van a la derecha del título; "¿Cuándo contaron?" y el buscador en una franja gris; la tabla pegada al borde inferior de la card. El buscador ahora también aparece en solo lectura (Vendedor y Planta).

## Razones del cambio
Consistencia con el resto del panel y menos cajas sueltas entre el encabezado y la tabla.

## Resultado final
Encabezado → 4 tarjetas → card de la tabla. La captura, el guardado con confirmación y la exportación siguen igual.
