# Listas de chequeo de las tiendas

## Objetivo

Nueva sección "Listas de chequeo", separada de la Pizarra:

- La tienda marca cada día sus listas de Servicio y de Administrador.
- Super admin y Finanzas ven el cumplimiento por tienda y editan las listas.
- La campana avisa a la tienda cuando se acerca cada chequeo con horario.

## Cambios realizados

- Ruta `/dashboard/listas-chequeo`. Va en el menú para Admin, Finanzas y Vendedor (`dashboard.listas-chequeo`), en el middleware del Vendedor y en Permisos (tipos, grupo e información del módulo).
- `features/store-checklists/`:
  - Tienda (`MyChecklistView`):
    - Pestañas Servicio / Administrador con su avance del día. Se recuerdan en `?nivel=`.
    - Aviso "Es hora del chequeo…" o "Próximo chequeo…" con botón "Ir al bloque".
    - Bloques con horario, estado (Ahora, Próximo, Completo) y barra de avance.
    - Cada actividad lleva botones grandes "Hecho" y "No". "No" pide una nota antes de guardarse.
    - La marca muestra quién (la cuenta) y a qué hora, y "Cambiar" la corrige. El guardado es optimista.
    - Al llegar desde la campana (`#bloque-…`) baja al bloque y lo resalta.
  - Admin y Finanzas (`ChecklistAdminView`):
    - Cumplimiento: % llenado de Servicio y de Administrador, actividades en "No" y la cuadrícula tiendas × días (S y A por color: completa, a medias, tiene "No", sin llenar).
    - La cuadrícula cambia de semana con flechas. En celular cada tienda es una tarjeta con sus 7 días.
    - Al tocar un día se abre el detalle en un panel lateral, de solo lectura y con navegación por día. Ahí se ve quién marcó, a qué hora y las notas. Se abre también desde la campana (`?tienda=&fecha=`).
    - Plantillas: por nivel, cada bloque se edita (nombre, horario, actividades con minutos, ordenar, quitar). Se guarda por bloque con estado "Sin guardar" o "Guardado". También se pueden agregar o quitar bloques, con confirmación.
- Campana: tipo `chequeo` con ícono ClipboardCheck.
- Tour guiado de la pantalla (`page-guide/content.ts`, `listas-chequeo`).
- Catálogo de diseño: sección "Listas de chequeo" en el README y ejemplo interactivo en `showcase.tsx`.

## Razones del cambio

Pedido de operaciones: las listas de chequeo son de las tiendas, en dos niveles (Servicio y Administrador). Se usa la misma cuenta de la tienda y no hay PIN. El administrador recibe el aviso cuando se acerca su chequeo.

## Resultado final

- `tsc` y ESLint de la sección limpios. Sigue el error preexistente de `showcase.tsx` (`Date.now` en el render), que no es de este cambio.
- Probado en navegador, en computadora y celular, con la lógica real de la API: la tienda marca Hecho y No con nota; la campana avisa el bloque próximo y en curso y lleva al bloque; Finanzas ve la cuadrícula y el detalle del día desde la cuadrícula y desde la campana; se edita y se guarda un bloque. Sin errores en consola.
