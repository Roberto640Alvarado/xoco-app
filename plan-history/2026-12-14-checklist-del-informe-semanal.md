# Checklist del informe semanal

## Objetivo

Que Admin y Finanzas escriban tareas para la tienda en la Pizarra semanal y la tienda las marque desde su Informe semanal. Al marcar una tarea:

- la tienda ve que se avisó a los administradores;
- a ellos les llega la notificación con el detalle;
- al tocarla, llegan a la Pizarra para ver qué está hecho.

## Cambios realizados

- Pizarra (`board-editor-section.tsx`):
  - Nuevo paso 2, "Tareas para la tienda" (`checklist-editor.tsx`). Cada tarea tiene título y detalle opcional, se puede agregar o quitar, y hay sugerencias rápidas cuando no hay ninguna.
  - Ya publicado, el paso muestra el avance ("2 de 3 cumplidas") y, por tarea, cuándo y quién la marcó o "Pendiente en la tienda".
  - "Información de la semana" pasa a ser el paso 3.
  - El checklist entra al autoguardado, a la vista previa y a la lista de la confirmación de publicar.
  - Al llegar con `#checklist` (desde la campana) baja a las tareas y las resalta un momento.
- Tienda (`store-checklist.tsx`, `my-report-checklist.tsx`):
  - Tarjeta "Tareas de la semana" con barra de avance, círculo grande para marcar y botón "Ya lo hice".
  - Desmarcar es un botón aparte, para no quitar una tarea por accidente.
  - Guarda al instante (optimista) y confirma con "Listo: avisamos a los administradores que cumpliste «…»".
  - En la vista previa la tarjeta es de solo lectura.
- `store-report-view.tsx`: nuevo espacio para el checklist entre el mensaje y los números.
- API y hooks: `setMyChecklistItem`, `useToggleMyChecklistItem`, tipos `ChecklistItem`, `ChecklistCheck` y `PublishedChecklistItem`. Los límites están en `lib/checklist.ts`, en espejo de la API.
- Campana: nuevo tipo `checklist` con el ícono ListChecks ("Checklist cumplido").
- Guía de la página: paso del tour y permisos actualizados en Pizarra e Informe semanal.

## Razones del cambio

Pedido del negocio: un checklist por tienda y por semana, con aviso a los administradores cuando se cumple.

La lista se maneja dentro de `ChecklistEditor` y no en la Pizarra completa. Así, escribir solo vuelve a dibujar el checklist; al escribir muy rápido, volver a dibujar toda la Pizarra (gráficas, editor y Xoco IA) llegaba a perder letras o a disparar "Maximum update depth". Por la misma razón, las tareas no usan animación `layout`.

## Resultado final

- `tsc` y ESLint de las features sin errores; solo quedan 2 advertencias preexistentes en usuarios.
- Probado con la API simulada en computadora y celular: Admin escribe, previsualiza y publica; la tienda marca y desmarca; la campana muestra la notificación; al tocarla se abre la Pizarra en las tareas con su avance.
