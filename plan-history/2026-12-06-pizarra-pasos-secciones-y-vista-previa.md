# Pizarra en tres pasos, secciones a elegir y vista previa

## Objetivo

Hacer la Pizarra semanal más clara para el admin: sin el tour ni la tarjeta de pasos, con confirmación al publicar y retirar, un flujo en orden (escribir → elegir la información → Xoco IA), la opción de elegir qué secciones de números ve la tienda y una vista previa de cómo la verá.

## Cambios realizados

### API (`xoco-api`)

- `WeeklyStoreReport`: `sections` (borrador) y `publishedSections` (lo publicado), JSON con la lista de secciones. `null` = todas (informes viejos).
- Enum `WeeklyReportSection` (`resumen`, `destacados`, `metas`, `venta-diaria`, `pagos`, `productos`) y `normalizeSections`.
- `PUT /weekly-reports/board` acepta `sections` (opcional, validado); la Pizarra las devuelve; publicar las congela y retirar las borra; `GET /weekly-reports/mine/:id` devuelve `sections`.
- Pruebas: secciones al crear y guardar, informe viejo = todas, publicar copia las secciones.

### Panel (`xoco-app`)

- Pizarra sin "Tour guiado" ni tarjeta de pasos. Una sola columna:
  - Barra fija arriba: tienda y semana, estado, guardado, y botones Vista previa, Copiar, Retirar y Publicar.
  - Paso 1 "Escribe el informe" (editor).
  - Paso 2 "Información de la semana": tarjetas con check por sección, cada una con su dato principal, y "Seleccionar todo". Dice cuántas secciones se agregarán al informe. Se guardan solas con el borrador.
  - Paso 3 "Pregúntale a Xoco IA" (solo Super admin): cada respuesta tiene "Copiar" y "Pegar en el informe" (pega en el paso 1 y regresa a él).
- Publicar y Retirar piden confirmación. La de Publicar resume qué se va: palabras del texto, secciones elegidas y si la tienda tiene el informe oculto.
- Vista previa (`ReportPreviewDialog`): el informe como lo verá la tienda, en computadora o celular, con botón para publicar desde ahí.
- `StoreReportView` (nuevo): la misma vista para el Vendedor y la vista previa. El Vendedor ve solo las secciones publicadas.
- `WeeklyKpis` muestra solo las secciones pedidas (sin el botón de "Ver detalle").
- Sistema de diseño: `CheckCard` y `CheckAll` nuevos (catálogo y README).

## Razones del cambio

El admin pidió menos ruido arriba, un orden claro de trabajo, controlar qué números ve cada tienda y ver el resultado antes de publicar.

## Resultado final

- API: 230 pruebas pasan, `tsc` sin errores. Panel: `tsc`, ESLint de lo tocado y `next build` sin errores.
- Probado en el navegador con API simulada: Pizarra completa, desmarcar secciones, pegar una respuesta de Xoco IA, vista previa en computadora y celular, confirmaciones de publicar y retirar, y la tienda viendo solo las secciones marcadas.
- Correr `npx prisma generate` en `xoco-api` (cambió `schema.prisma`).

## Ajuste: error en la vista previa en celular

- "Maximum update depth exceeded" en la gráfica de barras (Recharts 3) al cambiar a Celular: la caja animaba su ancho y la gráfica se volvía a medir sin parar.
- `ReportPreviewDialog`: sin animar el ancho; el contenido se vuelve a montar al cambiar de equipo, ya con su tamaño final.
- `AiChartView`: props fijas fuera del render (radio de barras, puntos, estilos), filas memorizadas, leyenda con alto fijo y `ResponsiveContainer` con `debounce`.
- Se quitó el título "Venta por día" repetido (la gráfica ya lo trae).

## Ajuste: secciones completas, con check y para enrollar

- El paso 2 ya no muestra tarjetas con un solo dato: cada sección enseña sus números completos (los mismos que verá la tienda).
- Cada sección es un acordeón (`CheckSection`, nuevo en el sistema de diseño en lugar de `CheckCard`): la flecha y el título la enrollan o despliegan; la pastilla "Agregar al informe" / "Se agregará" la marca. Sin marcar, el contenido se ve apagado.
- Arriba: "Seleccionar todo", "Enrollar todo / Desplegar todo" y cuántas secciones se agregarán.
- `KpiSectionContent` (nuevo): el contenido de una sección. Lo usan la Pizarra y la vista de la tienda (`WeeklyKpis`), así muestran lo mismo.
- `AiChartView` no dibuja el encabezado si la gráfica no trae título ni acciones.

## Ajuste: Xoco IA en columna lateral

- En laptop y monitor (desde `xl`, 1280 px) Xoco IA va en una columna fija a la derecha (360 px; 420 px en `2xl`), siempre a la vista mientras se baja por el informe.
- En celular y tableta queda debajo del informe; el atajo "Pedirle ideas a Xoco IA" del paso 1 solo aparece ahí.
- El informe queda en dos pasos (escribir y elegir la información).
