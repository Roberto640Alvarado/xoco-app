# Xoco IA › Chat: gráficas con el estilo del panel

## Objetivo
Que las gráficas y tablas que arma Xoco IA en el chat (y en el informe
semanal, que usa el mismo componente) se vean como las del resto del panel.

## Cambios realizados
- `design-system/components/ai-chart-view.tsx`:
  - Colores: de `--chart-1..5` (no pasaban la validación de dataviz: poco
    croma y contraste) a la paleta validada `--series-1..5`, la misma de las
    tiendas y los tipos de pago, en claro y oscuro.
  - Tooltip con el aspecto del de shadcn (`ChartTooltipContent`): fondo,
    sombra, cuadrito de color y valores alineados a la derecha.
  - Cuadrícula sólida y suave, cursor más visible, sombra en la card.
  - Se mantiene `ResponsiveContainer` con debounce: evita el ciclo de
    "Maximum update depth" al cambiar de tamaño dentro del chat.
- `ai-table-view.tsx`: sombra suave como las demás cards.
- El chat (historial, selector de IA, mensajes, adjuntos) no cambia.
