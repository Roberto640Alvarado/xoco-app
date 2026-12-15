# Gasto de IA: filtros en un modal

## Objetivo

Ordenar el encabezado de Xoco IA → Gasto, que tenía cuatro filtros a la vista (período, IA, llaves y usuario) y se veía desordenado.

## Cambios realizados

- Nuevo `AiUsageFiltersDialog`, el modal "Filtros", con cuatro secciones de tarjetas seleccionables:
  - **Período**: Hoy, Últimos 7 días, Este mes, Mes pasado.
  - **Inteligencia artificial**: Todas, Claude, ChatGPT, con su ícono.
  - **Llaves**: Llave actual o Todo el historial, con una línea que explica cada una.
  - **Usuario**: un selector.
- Los cambios se aplican con "Aplicar filtros". También tiene "Limpiar" (vuelve a los valores por defecto) y "Cancelar".
- El encabezado queda con el título y, a la derecha, pastillas con los filtros aplicados (ej. "Mes pasado · ChatGPT · Todo el historial"). Tocar una abre el modal. El botón **Filtros** muestra cuántos filtros se cambiaron.
- Responsive: en celular, las pastillas y el botón bajan debajo del título.

## Razones del cambio

Pedido del usuario: el encabezado tenía demasiados filtros.

## Resultado final

- `tsc` y ESLint limpios.
- Probado en el navegador, en computadora y celular: al aplicar "Mes pasado · ChatGPT · Todo el historial" la API recibe `dateFrom=2026-11-01&dateTo=2026-11-30&provider=openai&alcance=todo`. Sin errores.
