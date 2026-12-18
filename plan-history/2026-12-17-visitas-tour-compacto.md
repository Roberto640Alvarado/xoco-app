# Visitas: tour guiado compacto en el encabezado

## Objetivo
Quitar la card "Tour guiado" de Tráfico › Visitas porque roba espacio, y dejar
el tour y la información como íconos dentro del encabezado (variante A del
diseño "Encabezado de Visitas — variaciones").

## Cambios realizados
- Nuevo `design-system/components/tour-guide-actions.tsx`: brújula (con el
  puntito de "sin ver") e ⓘ como botones de ícono, separados por una línea.
- `PageGuideBar` acepta `variant` ("card" | "inline"). En "inline" muestra
  `TourGuideActions` y el modal de ⓘ trae "Iniciar tour" al pie.
- `ReportHeader` acepta `guide` ("card" por defecto | "inline"): en "inline"
  no hay card arriba y los íconos van al final de los controles de la
  `SectionCard`.
- `SalesFiltersBar` pasa `guide` a `ReportHeader`.
- `app/dashboard/visitas/page.tsx` usa `guide="inline"`.
- README y showcase del design system con el nuevo componente.

## Razones del cambio
La card del tour ocupaba una fila entera en cada reporte. Con la variante
inline el encabezado queda en una sola línea: título, fechas, tienda,
exportar y la ayuda.

## Resultado final
Visitas muestra un solo encabezado; el resto de pantallas siguen igual hasta
que se decida aplicarlo en ellas (basta `guide="inline"`).
