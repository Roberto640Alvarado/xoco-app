# Sección "Clientes y ticket por día" en la Pizarra

## Objetivo

Tener en el informe semanal, como sección que se marca o desmarca, las gráficas de órdenes y ticket promedio por día contra la semana pasada (lo que pedían a Xoco IA), sin depender de la IA.

## Cambios realizados

- Nueva sección `clientes-ticket` ("Clientes y ticket por día"), entre "Venta por día" y "Cómo pagaron los clientes".
- Nuevo componente del design system `DayComparisonChart`: barras por día de esta semana (oscuro) contra la pasada (claro), con el valor encima de la barra de esta semana y el % de cambio debajo de cada día (▲ verde / ▼ rojo). Los días que aún no llegan no tienen barra ni ceros, solo "pendiente". En celular cada día se rotula en tres renglones cortos para que no se encimen.
- La sección muestra dos gráficas, una debajo de otra: "Clientes (órdenes) por día" y "Ticket promedio por día" (venta ÷ órdenes de ese día), cada una con el total o promedio de la semana y su cambio arriba.
- `kpis-to-visuals.ts`: `dailyClientsTicketPoints` arma los puntos desde `kpis.daily`.
- Primera versión: dos gráficas pequeñas lado a lado (barras de órdenes y líneas de ticket); los días sin datos caían a $0, se saltaban rótulos y costaba leerlas. Se probó también una lista por día (`DayComparisonList`, queda en el design system), pero se prefirió gráfica.
- Showcase y README del design system actualizados.
- Usa los datos por día que ya traía el endpoint de KPIs (`daily`): no hay consultas nuevas a Odoo.

## Razones del cambio

La información ya estaba disponible; solo faltaba mostrarla como sección opcional junto a las demás gráficas.

## Resultado final

tsc y eslint sin errores; probado con capturas en escritorio y celular (modo oscuro) con datos reales de CENTRIKA de la semana 5–11 dic. Requiere el cambio de xoco-api que acepta la nueva sección.
