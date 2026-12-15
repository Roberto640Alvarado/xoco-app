# Gasto de IA: todos los administradores en "Por usuario"

## Objetivo

Que se vean todos los administradores en el filtro de usuario y en "Por usuario", aunque no hayan hecho consultas en el período.

## Cambios realizados

- La API ahora manda a todos los Super admin activos. En "Por usuario", los que no tienen consultas salen más tenues, con $0.00 y "Sin consultas en el período".

## Razones del cambio

Pedido del usuario: no salían todos los admin.

## Resultado final

Probado en el navegador: el selector de usuario del modal de Filtros lista a todos los admins y "Por usuario" muestra a los que no tienen gasto. Sin errores.
