# Listas de chequeo: submenú Servicio / Administrador

## Objetivo

Hacer más limpia la sección de Listas de chequeo, sobre todo para Admin y Finanzas, que la veían saturada:

- un submenú con una opción por lista;
- sin tour guiado.

## Cambios realizados

- Barra lateral: "Listas de chequeo" ahora es un submenú con **Servicio** (`/dashboard/listas-chequeo/servicio`) y **Administrador** (`/dashboard/listas-chequeo/administrador`). La ruta base redirige a Servicio.
- Cada opción muestra solo esa lista:
  - Tienda: encabezado "Lista de Servicio / Administrador" con "X de Y revisadas" y su barra (`LevelProgress`), el aviso del bloque que toca y los bloques. Ya no hay pestañas (se quitó `ChecklistLevelTabs`).
  - Admin y Finanzas: encabezado con "Cumplimiento | Plantilla". Debajo, la semana por tienda con una sola casilla por día (color y "30/41") y la leyenda abajo. Se quitaron las tarjetas de porcentajes y la doble barra S/A.
  - El detalle del día (panel lateral) muestra solo esa lista, con su avance arriba.
  - La plantilla edita solo los bloques de esa lista.
- Se quitó el tour guiado de la sección (`PageGuideBar` y su entrada en `page-guide/content.ts`).
- Campana (API): los links llevan a la opción de cada lista (`/listas-chequeo/administrador#bloque-…` y `/listas-chequeo/<lista>?tienda=&fecha=`).
- Permisos: la información del módulo apunta a la nueva ruta e indica que incluye Servicio y Administrador.

## Razones del cambio

Pedido del usuario: la vista de Admin se sentía con demasiada información, y prefiere entrar a cada lista desde el menú.

## Resultado final

`tsc` y ESLint de la sección limpios. Probado en el navegador, en computadora y celular, como tienda y como Finanzas, incluido el link de la campana al bloque, sin errores.
