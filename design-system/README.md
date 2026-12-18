# Sistema de diseño

Aquí vive todo lo visual del panel: qué componentes existen, cuándo usar cada uno y un catálogo con ejemplos en vivo.

**Regla:** todo componente o patrón visual nuevo se agrega a este catálogo (ejemplo en `showcase.tsx` + una línea en este README) en el mismo cambio en que se crea.

## Dónde vive cada cosa

- `design-system/components/`: los componentes propios del panel (SectionCard, Panel, ChocolateBarLoader, TourGuideCard, TourGuideActions, KpiCard, CardHeading, NoticeCard, InfoBadge, ChangeIndicator, ComparisonStat, SegmentedControl, DateTimePicker, QuantityStepper, ProgressSteps, HelpSteps, PreviewSheet, DeliveryTruck, SuccessCelebration, ValueBox, DataTable, AiChartView, AiTableView, GoalProgress, TrendStat, DayComparisonChart, DayComparisonList, SplitBar, RankedBarList, InsightList, CheckSection, CopyButton, SortableList). Se importan con `@/design-system/components/<nombre>`.
- `components/ui/`: los componentes base de shadcn/ui (Button, Input, Select, Dialog...), instalados con la CLI.
- `design-system/showcase.tsx`: catálogo en vivo de todo lo anterior.

## Ver el catálogo

Entra como Admin a **Administración → Sistema de diseño** (`/dashboard/admin/design-system`). El código de la página está en `design-system/showcase.tsx`.

## Botones (`components/ui/button.tsx`)

| Variante | Cuándo | Ejemplo |
| --- | --- | --- |
| `default` (primary) | La acción principal de la pantalla. Una sola por pantalla. | Guardar cambios |
| Agregar | `default` + ícono `Plus` (o el ícono del objeto) + verbo en infinitivo. | Registrar movimiento, Solicitar stock |
| `secondary` | Apoyo que no compite con la acción principal. Lleva borde y sombra suave para verse en modo claro. | Iniciar tour |
| `outline` | Acciones neutrales: filtros, exportar, ver detalle. | Exportar |
| `destructive` | Rechazar, eliminar, ocultar. | Rechazar |
| `ghost` / `link` | Bajo énfasis: cancelar, "más información". | Cancelar |

Tamaños: `lg`, `default`, `sm`, `xs` y los `icon*`. Los botones de las cards usan `default`/`sm`.

## Badges (`design-system/components/info-badge.tsx`)

`InfoBadge` con `tone`: `warning` (espera algo), `info` (en curso), `success` (listo), `danger` (rechazado o error), `violet` (en tránsito), `neutral` (sin énfasis). Con `dot` para estados, con `icon` para avisos. Roles: Admin `violet`, Finanzas `info`, Vendedor `warning`, Planta `success`.

## Cantidades y avance de procesos

- `QuantityStepper` (`design-system/components/quantity-stepper.tsx`): cantidad con botones − / + y campo editable (`step` 1 para piezas, 0.5 para kg). `value={null}` es "sin responder": campo vacío. `size="lg"` para formularios de tienda y planta (botones grandes). Es el control de cantidad de Inventario → Solicitudes (pedir, responder y recibir).
- `ProductPicker` (`design-system/components/product-picker.tsx`): elegir un producto de un catálogo largo. Buscador por texto (sin importar tildes) + pastillas de categoría ("Todas" y cada categoría con su conteo) que se combinan, y lista agrupada por categoría con un dato corto a la derecha (`detail`, ej. "Hay 12 u"). Úsalo en vez de un `Select` cuando hay más de ~20 productos. Lo usa Registrar movimiento.
- `ProductFilterSelect` (`design-system/components/product-filter-select.tsx`): filtro "Todos los productos" / un producto en una barra de filtros. Botón del ancho de un select (nombre recortado, completo al pasar el mouse) y lista más ancha que el botón, con buscador, agrupada por categoría y con los nombres completos. Úsalo en vez de un `Select` cuando los nombres son largos (ej. Inventario › Registro).
- `ProgressSteps` (`design-system/components/progress-steps.tsx`): línea de pasos de un proceso (hechos en verde, actual resaltado, pendientes en gris; `failed` marca el actual en rojo; `compact` para tarjetas). Repite el estado con número, ✓ o ✕ para no depender del color. La usa el avance de las solicitudes de stock.

## Formularios guiados (tienda y planta)

Para personas que casi no usan computadora: una sola cosa por paso, botones grandes y lo que se va a enviar siempre a la vista.

- `HelpSteps` (`design-system/components/help-steps.tsx`): "qué hago ahora" en 3 pasos grandes con número, ícono y una frase; el actual resaltado y los hechos con ✓. En móvil solo se ve el paso actual. Va arriba de Nueva solicitud y de la respuesta de planta.
- `PreviewSheet` (`design-system/components/preview-sheet.tsx`): hoja de papel con borde punteado y un listón "Solo es una vista previa de cómo va quedando. Todavía no se ha enviado nada." Muestra en vivo lo que recibirá el otro lado mientras se llena el formulario.
- `SuccessCelebration` (`design-system/components/success-celebration.tsx`): pantalla breve de "¡Listo!" (✓ con rebote y confeti, o un dibujo propio en `visual`) tras enviar una solicitud o despachar. `role="status"`.
- `DeliveryTruck` (`design-system/components/delivery-truck.tsx`): camión animado con la tableta de chocolate en la caja. `mode="road"` rueda en su lugar sobre la carretera (envío EN_CAMINO en tarjeta y detalle); `mode="depart"` arranca y sale (al despachar). `size` sm, md o lg. Todo respeta `prefers-reduced-motion`.

## Comparación de períodos

- `ChangeIndicator` (`design-system/components/change-indicator.tsx`): pastilla de cambio A vs. B con flecha y % con signo. Sube en `success`, baja en `danger`, sin cambio en `neutral`; "Nuevo" cuando B es 0. La flecha y el signo repiten el sentido para no depender del color.
- `ComparisonStat` (`design-system/components/comparison-stat.tsx`): tarjeta de número de un período contra otro: cada valor con el nombre de su período y el punto de color de la gráfica (azul = A, gris = B); el principal en grande con su `ChangeIndicator` y el comparado debajo. Misma forma que `StatTile`. La usa Productos → Comparación.
- `DateTimePicker` (`design-system/components/date-time-picker.tsx`): fecha y hora con el mismo `Calendar` de `DateRangeFilter` (nunca el `datetime-local` nativo): botón `outline` con la fecha, calendario de un día, hora y minutos con `Select` y "Aplicar"; `min`/`max` limitan el rango. Lo usa la fecha del Conteo.
- `SortableList` + `SortableHandle` (`design-system/components/sortable-list.tsx`): lista que se reordena **arrastrando** desde la manija ⋮⋮ (con @dnd-kit, el patrón "sortable" que se usa con shadcn/ui). Funciona con mouse, touch (mantener presionado) y teclado (Espacio, flechas, Espacio), y anuncia los movimientos en español. Úsala en vez de botones ↑ ↓. Cada fila pinta su manija con los `handleProps` que recibe. La usa la plantilla de las Listas de chequeo.
- `SegmentedControl` (`design-system/components/segmented-control.tsx`): 2-3 opciones excluyentes en una pastilla (ej. Unidades / Ingresos, Por dinero / Por unidad). Cada opción acepta un `icon` opcional antes del texto (ej. el logo de Claude u OpenAI). Para más opciones, un `Select`.

## Cards

- `SectionCard` (`design-system/components/section-card.tsx`): encabezado de pantalla con ícono, título, una frase y los botones a la derecha (`controlsOnly` cuando hay varios controles: queda solo la fila de controles, en una sola línea, sin ícono ni título). Es el encabezado de todas las pantallas de Inventario (Conteo, Solicitudes, Movimientos, Registro y Habilitación por tienda) y el que se usa en las secciones nuevas. Uso: `<SectionCard icon={PackagePlus} title="Solicitudes" description="Pide stock y sigue tus solicitudes.">{selector y botones}</SectionCard>`. La descripción es una sola frase corta; con varios filtros, `<SectionCard controlsOnly>`; `singleLineControls` deja filtros y botón en una sola línea desde `lg` (ej. Solicitudes del Admin); `tourId` para el tour guiado.
- `ReportHeader` (`features/page-guide/components/report-header.tsx`): encabezado de toda sección de reportes (Ventas, Tráfico, Productos, Tickets, Mayoreo, Cierre del mes). Junta la card del tour guiado con una `SectionCard` y los controles de la pantalla; el título, la frase corta, el tour y el modal salen de `features/page-guide/content.ts` según el rol. Una sección nueva se agrega ahí (`REPORT_GUIDES`) y usa `<ReportHeader page="...">`. También lo usan las pantallas de Administración (`admin-inicio`, `admin-odoo`, `admin-usuarios`, `admin-permisos`, `admin-diseno`); el bloque que sigue al encabezado es el ancla del primer paso del tour.
- `Panel` (`design-system/components/panel.tsx`): la card de contenido que va debajo del encabezado: formularios, listas y tablas. Título, frase corta, `badge` de estado y `action` a la derecha; `flush` para listas y tablas que llegan al borde; `tourId` para el tour. Es el hermano de `SectionCard`. Se usa en todo Administración. Las pantallas ocupan todo el ancho (sin `max-w`) y las cuadrículas internas se reacomodan: 1 columna en móvil, 2 en `sm`/`lg`, 4 en `xl`.
- `ChocolateBarLoader` (`design-system/components/chocolate-bar-loader.tsx`): la tableta de Xocolatísimo como es su empaque: envoltura blanca con mazorcas de cacao (amarillas, verdes, en línea y cortes rojos), sello redondo con el logo y "XOCOLATÍSIMO" en anillo, y etiqueta negra "CHOCOLATE · OSCURO / DARK · 85%". Las mazorcas se dibujan una tras otra y se desvanecen mientras el anillo gira despacio. Es la animación de "Iniciando sesión" y la base de `ChocolateLoader`; quieta y completa con `prefers-reduced-motion`. Reemplazó a "Xoco caminando" (`ChocolateWalker`) y a la mazorca (`CacaoLoader`), ya sin uso.
- `ChocolateLoader` (`design-system/components/chocolate-loader.tsx`): animación de carga con la tableta de chocolate (`ChocolateBarLoader`) (`size` sm, md o lg; `label` opcional; `delayed` para que aparezca con retraso). Va en las cargas de página completa: el arranque del panel, el cambio de sección (`app/dashboard/loading.tsx`) y las pantallas de espera. Las tablas y gráficas siguen con sus esqueletos y los botones con el ícono giratorio. Respeta `prefers-reduced-motion`.
- `ChocolateBreak` (`design-system/components/chocolate-break.tsx`): tableta de chocolate que se parte en dos, suelta migas y se vuelve a unir. Ya no se usa en el login (lo reemplazó `ChocolateBarLoader`); se queda quieta con `prefers-reduced-motion`.
- `TourGuideCard` (`design-system/components/tour-guide-card.tsx`): el título siempre es "Tour guiado"; "Iniciar tour" es `secondary`; ⓘ abre la explicación.
- `TourGuideActions` (`design-system/components/tour-guide-actions.tsx`): la versión compacta del tour guiado. Dos botones de ícono `outline` (brújula con el puntito ámbar de "sin ver" y ⓘ que abre el modal), separados de los controles por una línea. Va al final de la fila de la `SectionCard` y ahorra la card completa; se usa con `<ReportHeader guide="inline">` (o `SalesFiltersBar guide="inline"`). Hoy la usa Tráfico › Visitas; el modal de ⓘ trae "Iniciar tour" al pie.
- Gráficas nuevas: usar `ChartContainer` / `ChartTooltip` / `ChartTooltipContent` de `components/ui/chart.tsx` (shadcn) dentro de una card con ícono, título y descripción, como `VisitsTrendCard` (`features/visits/components/visits-trend-card.tsx`).
- `KpiCard` (`design-system/components/kpi-card.tsx`): tarjeta de un indicador: etiqueta con ícono a la derecha, número grande y una línea de contexto. `tone` "up" / "down" pinta esa línea en verde / ámbar con flecha (nunca solo color). Van en cuadrícula de 2 columnas en móvil y 4 en `xl`. La usa Tráfico › Visitas; `StatTile` sigue en las pantallas que no se han rediseñado.
- `CardHeading` (`design-system/components/card-heading.tsx`): encabezado de toda card de contenido (gráfica, tabla, lista): ícono en recuadro gris (`size-10 rounded-xl bg-muted`), título `text-base font-semibold`, frase corta y controles a la derecha (`action`). Las cards van en `rounded-2xl border bg-card shadow-xs p-4 sm:p-5`.
- `NoticeCard` (`design-system/components/notice-card.tsx`): aviso con tono (`info`, `success`, `warning`), una frase y un botón opcional.

Texto de las cards: una frase corta, sin guiones largos ("—"), y los botones siempre a la vista.

## Tablas (`design-system/components/data-table.tsx`)

`DataTable<T>` es la tabla estándar de Inventario (Conteo, Solicitudes, Movimientos, Registro):

- Encabezado fijo; ícono de filtro junto al título de cada columna con `filter` (`text` o `select`).
- Pie con "Mostrando X–Y de N", "Limpiar filtros", filas por página (10, 25, 50, 100) y paginación.
- Wrap de texto (`nowrap` solo para fechas y cantidades); en móvil se vuelve tarjetas (`mobile: "title" | "footer" | "hidden"`).
- `onRowClick` para abrir un modal de detalle; la tabla muestra lo esencial y el resto vive en el modal.
- `getRowClassName` para resaltar filas (ej. en Conteo, las filas con un conteo escrito sin guardar llevan `bg-primary/[0.04]`).
- `onFilteredRowsChange` avisa las filas que quedan tras los filtros (todas las páginas). Todo botón "Exportar" junto a una `DataTable` exporta esas filas, no `rows` completo ni solo la página visible.
- Listados que pagina la API: el Excel trae TODAS las páginas con los mismos filtros de la pantalla (ej. `fetchAllPosTickets` en Órdenes); `ExportExcelButton` acepta `sheets` async para eso.
- `TablePagination` (`design-system/components/table-pagination.tsx`): el pie de paginación (Mostrando X–Y de N, filas por página y botones). Lo usa `DataTable` y los listados que pagina la API (ej. Tickets → Órdenes).
- Tabla de captura (Conteo): `ValueBox` (`design-system/components/value-box.tsx`) para el valor de solo lectura y un `Input` con borde marcado para el editable. El campo arranca vacío con el valor de referencia como placeholder; al escribir se marca con borde `primary` y debajo sale una `InfoBadge` `sm` con la diferencia (Cuadra en `success`, Sobran en `info`, Faltan en `warning`). Enter o ↓ pasa al siguiente campo y ↑ al anterior.

## Gráficas, tablas y metas de informe

- `AiChartView` (`design-system/components/ai-chart-view.tsx`): gráfica con el formato de Xoco IA (`barras`, `lineas`, `area`, `pastel`), título, nota y `actions` junto al título. La usan el chat de Xoco IA (con Excel/PDF) y el Informe semanal, que guarda la gráfica como datos y la vuelve a dibujar igual (también los KPIs de la semana).
- `AiTableView` (`design-system/components/ai-table-view.tsx`): tabla con el formato de Xoco IA: números a la derecha, encabezado fijo, scroll horizontal en celular y `actions` junto al título.
- `GoalProgress` (`design-system/components/goal-progress.tsx`): avance contra una meta: % grande, barra de alcance (ámbar por debajo, verde al cumplir) y, con `expectedPercent`, una rayita de dónde se debería ir a la fecha con la frase "Vas al ritmo / Vas atrás". `remaining` dice cuánto falta. Sin meta dice "Sin meta" en vez de 0%. Lo usan las metas del mes del Informe semanal.
- `TrendStat` (`design-system/components/trend-stat.tsx`): un número grande con su cambio contra el período anterior en una frase ("12% más que la semana pasada") y el valor de antes. Para el resumen de arriba de un informe.
- `DayComparisonChart` (`design-system/components/day-comparison-chart.tsx`): barras día por día de este período (oscuro) contra el anterior (claro). El valor de este período va encima de su barra y el % de cambio debajo de cada día (▲ verde / ▼ rojo); los días que aún no llegan no tienen barra, solo "pendiente". Todos los días se rotulan; en celular el rótulo pasa a tres renglones cortos. Úsala para comparar un dato por día entre dos semanas (la usa "Clientes y ticket por día" del informe semanal).
- `DayComparisonList` (`design-system/components/day-comparison-list.tsx`): comparación día por día en filas (ej. clientes y ticket de esta semana vs. la pasada). Cada día muestra el número, su cambio con `ChangeIndicator` y dos barritas a la misma escala (este período oscuro, el anterior claro). Los días que aún no llegan van en una línea gris con el valor de referencia, nunca como cero. En pantalla angosta cada día es una tarjeta. Úsala en vez de una gráfica cuando lo importante es leer cada día, no la forma de la curva.
- `SplitBar` (`design-system/components/split-bar.tsx`): cómo se reparte un total entre 2–4 partes (ej. efectivo contra tarjeta). Una barra partida y debajo cada parte con su color, nombre, monto y %: nunca depende solo del color. Úsala en vez de un pastel cuando son pocas partes.
- `RankedBarList` (`design-system/components/ranked-bar-list.tsx`): ranking (ej. productos más vendidos) con posición, nombre, barra proporcional y monto.
- `CheckSection` y `CheckAll` (`design-system/components/check-card.tsx`): sección tipo acordeón con casilla. La flecha y el título enrollan o despliegan el contenido; la pastilla de la derecha ("Agregar" / "Agregada") la marca. Marcada lleva borde de marca; sin marcar, el contenido se ve apagado. `CheckAll` es el "Seleccionar todo" con estado a medias. Para elegir qué se incluye en algo viendo el contenido completo, como las secciones del Informe semanal. `role="checkbox"` y `aria-expanded` para lectores de pantalla.
- `RankedBarList` también acepta `showRank={false}`, `color` y `tag` por fila (ej. métodos de pago coloreados por tipo).
- `InsightList` (`design-system/components/insight-list.tsx`): conclusiones cortas en lenguaje simple con tono `good` / `warning` / `info` (ícono + color + texto para lectores de pantalla).
- `CopyButton` (`design-system/components/copy-button.tsx`): copia al portapapeles y muestra "Copiado". `value` puede ser una función para armar el texto al copiar (ej. el informe completo). Lo usan Xoco IA y el Informe semanal.

## Editor del informe semanal

El informe se escribe con Tiptap (`features/weekly-reports`): barra de formato (deshacer, títulos H2/H3, negrita, cursiva, subrayado, tachado, resaltado, listas, pendientes, cita, separador, alineación y enlace) y las gráficas/tablas de Xoco IA como bloques que se arrastran o se quitan. La tipografía del contenido vive en `.report-content` (`app/globals.css`) y es la misma en la Pizarra y en la vista de la tienda.

## Recibo de orden

El detalle de una orden (Tickets → Órdenes) se dibuja como el recibo de la caja: fondo `muted`, borde troquelado arriba y abajo, líneas separadas con guiones, montos con puntos guía y cifras tabulares. Es el único lugar del panel con ese tratamiento; no se reutiliza para otras cards.

## Listas de chequeo (`features/store-checklists/components/`)

- `ChecklistBlockCard`: un bloque de la lista (Apertura, Cierre o un horario del administrador) con su horario, estado ("Ahora", "Próximo", "Completo"), barra de avance (verde = hecho, rojo = no) y sus actividades.
- `ChecklistItemRow`: una actividad con botones grandes **Hecho** (`outline` verde) y **No** (`outline`); "No" abre una nota obligatoria antes de guardarse. Marcada, muestra quién y a qué hora, y "Cambiar" la desmarca. Sin `onMark` es de solo lectura.
- `ChecklistDayDialog`: detalle de un día de una tienda en un modal grande (pantalla completa en celular): resumen en 4 tarjetas (hechas, en «No», sin revisar, avance), índice de bloques que lleva a cada uno, "Lo que no se pudo" con sus notas y los bloques en solo lectura.
- `LevelProgress`: "18 de 27 revisadas" con su barra (verde hecho, rojo no), en el encabezado de cada lista. `ComplianceGrid`: tiendas × días de una lista, una casilla por día con su color (completa, a medias, con "No", sin llenar).

## Otros

- `ThemeSwitch` (`components/ui/theme-switch.tsx`): interruptor claro/oscuro del header (vía `ThemeToggle`): pastilla con pulgar que se desliza y el ícono del modo actual (sol en claro, luna en oscuro). Reemplazó al interruptor de cielo (`SkyToggle`, ya sin uso).
- `InfoHint` (`features/inventory-guide/components/info-hint.tsx`): ⓘ que abre un modal con la explicación de un concepto.
- Tokens, animación y principios generales: sección "Sistema de Diseño" de `CLAUDE.md`.
