# Enviar stock a otra tienda (sin que la otra lo pida)

## Objetivo

Que una tienda (ej. CENTRIKA) pueda mandar producto de su inventario a otra (ej. Ramblas) cuando los jefes lo indican, sin esperar a que la otra tienda lo pida. Antes solo el Admin podía armarlo (eligiendo CENTRIKA como quien surte); el Vendedor solo podía pedir para su tienda.

## Cambios realizados

- `NewRequestDialog`: para el Vendedor, selector "Pedir stock" / "Enviar a otra tienda". En "Enviar" elige la tienda que recibe (las que tienen Inventario), agrega productos y pulsa "Registrar envío". Textos, pasos de ayuda, notas rápidas, vista previa ("CENTRIKA → Tienda Ramblas") y pantalla de éxito propios del envío.
- El payload es el mismo que usa el Admin: `posConfigId` = tienda que recibe y `sourcePosConfigId` = la tienda del Vendedor.
- `StockRequestsView`: pasa la tienda del Vendedor al diálogo y toma su nombre de cualquier solicitud donde participe (recibe o surte), no solo de la primera.

## Razones del cambio

Así la tienda que surte despacha el envío desde Solicitudes (se le resta del inventario en ese momento) y la que recibe confirma lo que le llegó, igual que en una solicitud normal entre tiendas.

## Resultado final

Verificado con tsc, eslint y capturas en escritorio y celular contra la API simulada (el POST lleva `posConfigId` de la tienda destino y `sourcePosConfigId` de la propia). Requiere el cambio correspondiente en xoco-api.
