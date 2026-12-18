# Pizarra semanal: tour compacto y pasos con el estilo de cards

## Objetivo
Llevar a Xocolatísimo › Pizarra semanal el diseño de las demás pantallas sin
tocar cómo se arma el informe.

## Cambios realizados
- La barra fija de arriba (tienda, semana, estado, Vista previa, Copiar,
  Publicar) suma al final los íconos de tour y ⓘ (`PageGuideBar
  variant="inline"`). Antes la pantalla no tenía cómo abrir su tour ni su
  modal de información, aunque el contenido ya existía.
- La barra lleva `data-tour="report-header"`, el ancla del primer paso del
  tour ("Semana"), también en la barra mínima de carga.
- Los pasos (Escribe el informe, Tareas para la tienda, Información de la
  semana) usan el encabezado de las demás cards: ícono en su recuadro,
  título con la pastilla "Paso N" y la descripción debajo.
