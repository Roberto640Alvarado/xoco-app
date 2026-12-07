# Informe para todas las tiendas y selector de tienda en la barra

## Objetivo

Elegir la tienda desde la barra del informe en la Pizarra, con la opción "Todas las tiendas": un solo informe que se manda a cada tienda con sus propios números.

## Cambios realizados

### API (`xoco-api`)

- "Todas las tiendas" es la tienda `0` (`ALL_STORES_ID`). `WeeklyReportBoardQueryDto` acepta `posConfigId` 0. El borrador de la Pizarra y el guardado automático no consultan Odoo para ese id.
- `publish` de la tienda 0 (`publishToAllStores`): para cada tienda activa copia el texto y las secciones a su informe de la semana (lo crea o reemplaza el que tenía), calcula sus números y lo publica. Sigue aunque una tienda falle y devuelve `storeResults` con cómo le fue a cada una. El borrador de "Todas" queda publicado si al menos una tienda se publicó.
- `unpublish` de la tienda 0 (`unpublishAllStores`): quita la publicación de esa semana en todas las tiendas que la tengan (los borradores se quedan).
- Pruebas: borrador de "Todas" sin Odoo, publicar a todas (crear y reemplazar), una tienda que falla y retirar de todas.

### Panel (`xoco-app`)

- La tienda se elige en la barra fija del informe (`StoreStatusSelect`): "Todas las tiendas" (con "X de N publicadas") y cada tienda con el estado de su informe y el ojo tachado si la tiene oculta. Se quitaron los botones de tiendas de arriba.
- Modo "Todas las tiendas":
  - Aviso de que se manda a todas y reemplaza informes ya hechos.
  - Paso 2 con "Números de ejemplo: [tienda]" (cada tienda recibe los suyos); Xoco IA y la vista previa usan esa tienda de ejemplo.
  - Botones "Publicar a todas" / "Retirar". La confirmación lista las tiendas, cuáles se reemplazan y cuáles lo tienen oculto.
  - Después de publicar o retirar: aviso con el resultado por tienda ("Publicado en 3 de 4 tiendas. No se pudo en: …").
- Se recargan los estados y borradores de las tiendas después de publicar o retirar en todas.

## Razones del cambio

Los admin suelen mandar el mismo mensaje a todas las tiendas; así lo escriben una vez y cada tienda ve sus propios números.

## Resultado final

- API: todas las pruebas pasan y `tsc` sin errores. Panel: `tsc` y ESLint de lo tocado sin errores.
- Probado en el navegador con API simulada: elegir "Todas", escribir, confirmar y ver el resultado por tienda (incluida una tienda con error).
- `components/store-status-chips.tsx` ya no se usa: borrarlo a mano.

## Ajuste: barra del informe a todo el ancho

- La barra (tienda, semana, estado, Vista previa, Copiar, Retirar y Publicar) ocupa todo el ancho de la página, encima del informe y de Xoco IA.
- `BoardEditorSection` arma la grilla bajo la barra y recibe Xoco IA como `aside` (antes la grilla vivía en `WeeklyBoardView`).
- Xoco IA queda fija a la derecha justo debajo de la barra (`xl:top-36`, alto `100dvh - 10rem`).

## Ajuste: barra más clara y sin aviso de tienda oculta

- Se quitó el aviso "{tienda} no ve el Informe semanal" de la Pizarra. La tienda oculta se sigue marcando con el ojo tachado en el selector, en la vista previa y en la confirmación de publicar.
- Barra del informe ordenada: en pantalla grande todo en una línea (tienda, semana como etiqueta, estado, guardado | Vista previa, Copiar, Retirar, Publicar). En tableta, las acciones pasan abajo repartidas a lo ancho; en celular el selector ocupa todo el ancho y Publicar va en su propia línea.

## Ajuste: chat lateral según el espacio disponible

- Se quitó el texto "Pregúntale a Xoco IA…" de arriba del chat y el botón de lápiz (nuevo chat) del chat de la Pizarra; cambiar de tienda o de semana ya abre un chat nuevo.
- El chat pasa al lado según el ancho que de verdad queda para el informe (container query `@4xl`, unos 896 px), no según la pantalla: con laptop de 1280 px y el menú abierto ya sale al lado; con menos espacio va debajo (y cerrando el menú lateral vuelve al lado).
- Columna del chat: 320 px (400 px con mucho espacio), fija bajo la barra; el informe se desplaza a la izquierda.

## Ajuste: encabezado y barra en una sola tarjeta

- Se quitó la tarjeta "Pizarra semanal" de arriba: el título (ícono; con texto en pantallas grandes) y las flechas de semana van dentro de la barra del informe, junto al selector de tienda, el estado y Vista previa / Copiar / Publicar. Mientras carga o si falla, se ve una barra mínima con el título y la semana.
- Barra más baja (una sola fila en laptop y monitor): selector y semana de 36 px, "Guardado 4:32 p. m." con solo la hora si fue hoy; en laptop solo el ícono (la hora sale al pasar el cursor).
- En celular: tienda arriba, semana en su propia fila a lo ancho, luego estado y botones.
- El chat lateral sube para quedar justo bajo la barra (`top-32`).

## Ajuste: pagos partidos en la vista de celular

- En la vista previa (Celular) y en la pantalla de la tienda, la tarjeta "Cómo pagaron los clientes" se salía del ancho con nombres largos (ej. "Transferencias bancarias") y tipografías anchas.
- `RankedBarList`: es contenedor (`@container`), las filas se encogen (`min-w-0`), el nombre se recorta con "…" (título completo al pasar el cursor) y la etiqueta "Tarjeta / otro" se esconde en anchos chicos (el color de la barra ya distingue efectivo de tarjeta). "161 pagos" no se parte.
- `WeeklyKpis`: secciones y grilla con `min-w-0` y tarjetas con menos relleno en celular.

## Ajuste: vista de la tienda sin tour ni encabezado

- En el Informe semanal del Vendedor se quitaron el "Tour guiado", la tarjeta "Informe semanal" y los botones de semana sueltos.
- La semana se elige con un selector dentro del encabezado del informe (tienda, semana y fecha de publicación), junto a Copiar. Cada opción dice "Esta semana", "Semana pasada" o cuándo se publicó; con más de 12 semanas aparecen flechas para ver las anteriores.

## Ajuste: el mensaje va primero

- En el informe de la tienda (y en la vista previa) el texto del informe sale primero, justo bajo el encabezado de la semana, en una tarjeta simple sin título ni la mención "Admin y Finanzas". Después van los números.
