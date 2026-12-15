# Gasto de IA: historial de llaves anteriores

## Objetivo

Que en Xoco IA → Gasto se vea lo gastado con las llaves anteriores. Al cambiar una llave con "reiniciar contador", ese gasto desaparecía de la pantalla, aunque los registros seguían en la base.

## Cambios realizados

- Selector nuevo en el encabezado: **Llave actual** (como antes: cada IA cuenta desde su último cambio de llave con reinicio) y **Todo el historial** (incluye lo de llaves anteriores). Se manda a la API como `alcance`.
- En "Por IA", junto a la fecha del cambio de llave, un enlace "Ver todo el historial".
- Sección nueva **Historial de llaves** (`ai-key-history.tsx`). Por cada IA muestra su total y una fila por llave:
  - "Llave ••••Zx7m · En uso desde…", luego las anteriores con su rango de fechas, y "Llaves anteriores" para lo que hubo antes del registro.
  - En cada fila: gasto, consultas y una barra.
- Responsive: en celular las tarjetas de cada IA van una debajo de otra.

## Razones del cambio

Pedido del usuario: no salía el historial de las API keys anteriores.

## Resultado final

- `tsc` y ESLint limpios.
- Probado en el navegador con la lógica real del servicio de Gasto: con "Todo el historial" el gasto del mes incluye lo de la llave anterior, y el historial reparte el gasto por llave. Sin errores.

## Ajuste

Una IA sin ninguna llave guardada en el panel ya no aparece como "Llave en uso":

- Si nunca tuvo consultas, su tarjeta dice "Sin llave guardada y sin consultas".
- Si tuvo consultas, salen como "Sin llave registrada".
- Con el filtro de una IA, el historial muestra solo esa IA.
- La terminación de la llave (••••608A) va en monoespaciada y el resto del texto en la letra normal.
