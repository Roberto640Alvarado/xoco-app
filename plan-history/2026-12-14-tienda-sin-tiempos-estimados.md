# Listas de chequeo: la tienda no ve los tiempos estimados

## Objetivo

Que en la vista de la tienda no aparezca el estimado del bloque ("≈ 4 h 10 min") ni los minutos de cada actividad.

## Cambios realizados

- `ChecklistBlockCard`, `ChecklistItemRow` y `ChecklistDayContent` reciben `showTimes` / `showMinutes`. Por defecto valen true, para que Admin y Finanzas sigan viendo los tiempos en el detalle del día y en la plantilla.
- `MyChecklistView` (la tienda) pasa `showTimes={false}`.
- Sin la línea de minutos, el texto de cada actividad queda centrado verticalmente con los botones Hecho / No.

## Razones del cambio

Pedido del usuario: en las tiendas no debe salir el estimado en horas o minutos.

## Resultado final

- `tsc` y ESLint limpios.
- Probado en el navegador: la tienda no ve "≈" ni "min"; Finanzas sí los ve en el detalle del día.
