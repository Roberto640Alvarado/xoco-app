# Filtro por categoría en Registrar movimiento

## Objetivo

Que en tienda puedan encontrar rápido el producto al registrar una merma, regalía, degustación o entrada, sin recorrer todo el catálogo (antes solo había un select con búsqueda por tecleo).

## Cambios realizados

- Nuevo `ProductPicker` en `design-system/components/product-picker.tsx`: buscador por texto (sin importar tildes), pastillas de categoría ("Todas" + cada categoría con su conteo) que se combinan con el texto, y lista agrupada por categoría con un dato corto a la derecha. Estado vacío con "Quitar filtros" y línea "Elegiste X · Categoría".
- `CreateMovementDialog` usa `ProductPicker` en lugar del `Select`. Cada producto muestra su existencia estimada ("Hay 12 u", "Hay 1.25 kg", "Sin contar" o "Receta") para confirmar que es el correcto.
- Diálogo un poco más ancho (`sm:max-w-lg`) y `min-w-0` para que las pastillas no desborden en celular (en celular se desplazan de lado; desde `sm` se acomodan en varias filas).
- Showcase y README del design system actualizados.

## Razones del cambio

Las tiendas tienen muchos productos; escribir "bombón" mostraba todos los bombones mezclados. Filtrar primero por categoría y luego por texto reduce la lista a unos pocos productos.

## Resultado final

Verificado con tsc, eslint y capturas en escritorio y celular (modo oscuro) contra la API simulada. No requiere cambios en xoco-api: `categoryName` ya venía en `GET /inventory/stores/:posConfigId/items`.
