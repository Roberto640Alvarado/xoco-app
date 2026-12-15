# Plantilla de listas de chequeo: arrastrar para ordenar

## Objetivo

Mejorar el diseño de cada actividad en la plantilla de las Listas de chequeo y cambiar el orden **arrastrando**, sin flechas ↑ ↓.

## Cambios realizados

- Dependencias: `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities` y `@dnd-kit/modifiers`. Es la base del patrón "sortable" que se usa con shadcn/ui.
- Nuevo componente del design system `SortableList` + `SortableHandle` (`design-system/components/sortable-list.tsx`):
  - Reordena arrastrando desde la manija ⋮⋮, con mouse, touch (mantener presionado) y teclado (Espacio, flechas, Espacio; Escape cancela).
  - El movimiento queda limitado a vertical, dentro de la lista.
  - Los anuncios para lectores de pantalla van en español.
- Cada actividad de la plantilla (`checklist-block-editor.tsx`) quedó en una tarjeta limpia:
  - Manija ⋮⋮ y número en círculo.
  - El texto se edita en línea (sin borde hasta pasar el mouse o enfocar).
  - Minutos en una pastilla compacta (⏱ 10 min).
  - Botón de quitar que aparece al pasar el mouse en escritorio y queda siempre visible en celular.
  - Al arrastrar, la tarjeta se eleva con sombra.
  - Arriba, una pista: "Arrastra desde los puntos para cambiar el orden".
  - Se quitaron las flechas.
- Catálogo: línea en el README y ejemplo en `showcase.tsx`.

## Razones del cambio

Pedido del usuario: un mejor diseño de cada actividad y reordenar arrastrando, como en shadcn.

## Resultado final

- `tsc` y ESLint de lo tocado limpios.
- Probado en el navegador:
  - Arrastrar con mouse mueve la actividad y "Guardar bloque" guarda el nuevo orden.
  - Con el teclado también reordena.
  - En celular la tarjeta se acomoda en dos líneas.
- Sin errores en consola.
- Hay que correr `npm install` en xoco-app para bajar las librerías nuevas.
