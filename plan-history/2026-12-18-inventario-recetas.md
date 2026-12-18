# Inventario › Recetas con el diseño de los reportes

## Objetivo
Mismo diseño que el resto de Inventario (sin tarjetas de indicadores).

## Cambios realizados
- Encabezado: tienda, Copiar de otra tienda, Nueva receta y los íconos de tour/ⓘ ("recetas" entra en `INLINE_PAGES`; la card de tour del layout ya no sale aquí).
- Las recetas van en una card "Recetas de <tienda>" con `CardHeading` y el conteo en la descripción; cada receta es una tarjeta más ligera (`bg-muted/20`, sin sombra) dentro de la card.
- El estado vacío y el error van en cards del mismo estilo.

## Resultado final
Encabezado → card con las recetas. Crear, editar, quitar (con confirmación) y copiar no cambian.
