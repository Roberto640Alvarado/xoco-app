# Listas de chequeo: detalle del día en un modal grande

## Objetivo

En Cumplimiento, abrir el detalle de un día en un modal grande, responsive y con un diseño premium, en lugar del panel lateral.

## Cambios realizados

- Nuevo `ChecklistDayDialog` (reemplaza a `ChecklistDaySheet`, que se borró):
  - Encabezado: nombre de la tienda, la lista (Servicio o Administrador), "Hoy" si aplica, la fecha y la navegación por día.
  - Resumen en 4 tarjetas: hechas, en «No», sin revisar, y avance con su barra (verde hecho, rojo no).
  - Escritorio: a la izquierda el índice de bloques con su avance (al tocar uno, el cuerpo baja a ese bloque sin mover el encabezado) y "Lo que no se pudo" con cada nota; a la derecha, los bloques en solo lectura con quién marcó y a qué hora.
  - Celular: pantalla completa, el resumen en una fila compacta, el índice como tarjetas deslizables y "Lo que no se pudo" arriba de los bloques.
- `checklist-admin-view.tsx` usa el modal. Se agregó la línea al README del design system.

## Razones del cambio

Pedido del usuario: el detalle se veía apretado en el panel lateral.

## Resultado final

- `tsc` y ESLint limpios.
- Probado en el navegador, en computadora y celular: se abre desde la cuadrícula, cambia de día, el índice baja al bloque y "Lo que no se pudo" muestra las notas. Sin errores.
