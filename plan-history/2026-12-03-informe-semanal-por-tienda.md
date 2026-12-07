# Informe semanal por tienda (Pizarra semanal + Informe semanal)

## Objetivo

Que Admin y Finanzas armen cada semana (sábado a viernes) el informe de rendimiento de cada tienda, con ayuda de Xoco IA, y que cada tienda lo reciba en su propio módulo, viendo solo lo suyo.

## Cambios realizados

- **Pizarra semanal** (`/dashboard/pizarra-semanal`, Super admin y Finanzas, moduleKey `dashboard.pizarra-semanal`):
  - Semana (flechas, sáb–vie) y tienda en la URL (`?semana=YYYY-MM-DD&tienda=ID`); el selector de tienda muestra el estado de su informe (sin empezar, borrador, publicado, cambios sin publicar).
  - "Números de la semana" automáticos: venta, órdenes y ticket contra el mismo tramo de la semana anterior, metas del mes (venta, visitas, ticket), venta por día, productos más vendidos y efectivo vs. otros medios.
  - Editor WYSIWYG con Tiptap (`features/weekly-reports/components/report-editor.tsx`): títulos, negrita, cursiva, subrayado, tachado, resaltado, listas, pendientes, cita, separador, alineación y enlaces; gráficas y tablas de Xoco IA como bloques que se arrastran o se quitan.
  - Guardado automático con control de versión (409 si otro usuario guardó antes, con aviso para cargar la última versión), Copiar, Publicar / Publicar cambios y Retirar.
  - Xoco IA a la derecha (solo Super admin): chat compacto enfocado en la tienda y la semana, con "Al informe" en cada gráfica/tabla y "Agregar al informe" en cada respuesta. En celular, pestañas Informe / Xoco IA.
- **Informe semanal** (`/dashboard/informe-semanal`, Vendedor, moduleKey `dashboard.informe-semanal`): lista de semanas publicadas de su tienda, el informe en solo lectura, los números congelados al publicar y Copiar. Aviso en la campana al publicarse.
- Compartido: `types/ai-visuals.ts`, `lib/value-format.ts` y, en el sistema de diseño, `AiChartView`, `AiTableView`, `GoalProgress` y `CopyButton` (movido desde ai-xoco). `MonthNavigator` acepta etiquetas para navegar semanas.
- Menú, middleware (ruta del Vendedor), Permisos (catálogo, íconos, grupo "Informe semanal" e info), guía/tour de ambas pantallas y estilos `.report-content` en `app/globals.css`.
- Dependencias nuevas: `@tiptap/react`, `@tiptap/pm`, `@tiptap/starter-kit`, `@tiptap/extension-text-align`, `@tiptap/extension-highlight`, `@tiptap/extension-list` y `@tiptap/extensions`.

## Razones del cambio

- Módulos separados: la Pizarra es el espacio de trabajo de los admin y el Informe semanal es lo único que ve la tienda (nunca el borrador ni el chat).
- Los KPIs salen de los reportes que ya existen, así no hace falta preguntarle a la IA lo básico.
- El contenido se guarda como JSON de Tiptap validado por la API (nunca HTML) y las gráficas como datos, para dibujarlas igual en la Pizarra y en la tienda.
- La página une las features (weekly-reports y ai-xoco) para no importar una feature dentro de otra.

## Resultado final

- `npx tsc --noEmit` sin errores, `npm run build` correcto (rutas nuevas generadas) y `npm run lint` sin problemas nuevos (queda el error previo de `design-system/showcase.tsx`).
- Probado en navegador contra una API simulada: crear el borrador, preguntar a la IA (envía `reportContext`), agregar texto, gráfica y tabla al informe, guardar con versión, publicar, y la vista del Vendedor con el informe publicado.
