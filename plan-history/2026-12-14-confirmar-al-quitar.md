# Confirmación en todas las acciones de quitar

## Objetivo

Que toda acción de eliminar o quitar pida confirmación antes de hacerse.

## Cambios realizados

- Plantilla de Listas de chequeo (`checklist-block-editor.tsx`):
  - Quitar una actividad abre "¿Quitar esta actividad?". El mensaje dice cuál se quita y que lo ya marcado en días anteriores se queda en el historial.
  - Descartar un bloque nuevo, todavía sin guardar, abre "¿Descartar este bloque nuevo?".
  - Quitar un bloque ya pedía confirmación.
- Checklist de la Pizarra (`weekly-reports/components/checklist-editor.tsx`): quitar una tarea abre "¿Quitar esta tarea?". El mensaje avisa si la tienda ya la había marcado y que deja de verla al publicar los cambios.
- Todas usan `ConfirmDialog` en su variante `destructive`.

## Razones del cambio

Pedido del usuario: las acciones de eliminar siempre con confirmación.

## Resultado final

- `tsc` y ESLint limpios en lo tocado.
- Probado en el navegador: "Cancelar" no quita nada y "Quitar actividad" la quita.
