# Drawer de notificaciones más limpio

## Objetivo

Que el panel de notificaciones se vea limpio y premium: sin tarjetas por aviso, sin mayúsculas, sin el punto negro de "sin leer", con un ícono por tipo y las ya abiertas en un gris leve.

## Cambios realizados

- `NotificationRow`: filas a todo el ancho separadas por una línea fina, sin tarjeta ni borde redondeado.
- Ícono por tipo en vez del triángulo de advertencia: caja (Inventario), caja con + (Solicitud de stock) y documento (Informe semanal), con un tinte suave según lo que pide; en las leídas el ícono queda gris.
- Sin leer = fondo blanco y título en negrita; leídas = fondo gris leve y título normal. Se quitó el punto negro (queda "Sin leer" solo para lectores de pantalla).
- Etiquetas en tipo oración ("Hoy", "Inventario"), sin mayúsculas ni el tipo de aviso arriba del título: ahora va en la línea de detalle ("Inventario · Trufa Oscura · 2 · registró cajapaseo").
- El correo de quien registró se acorta a la parte antes de la @.
- La hora va a la derecha del título en pantalla ancha y al inicio del detalle en celular; la flecha solo aparece al pasar el mouse (y no en celular).
- Encabezado sin el bloque negro de la campana; "Marcar todo como leído" pasa a "Marcar leídas"; la pestaña "No leídas" sin el punto.

## Razones del cambio

Con muchas mermas seguidas, las tarjetas grandes con ícono de alerta y correo completo saturaban el panel.

## Resultado final

tsc y eslint sin errores; revisado con capturas en claro, oscuro y celular con la API simulada.
