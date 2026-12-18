# Administración: encabezado compacto

## Objetivo
Llevar a Xocolatísimo › Administración el diseño de las demás pantallas.

## Cambios realizados
- Inicio de Administración: la card "Tour guiado" se cambia por el
  encabezado estándar (`ReportHeader page="admin-inicio" guide="inline"`):
  ícono, "Administración", su frase y los íconos de tour y ⓘ.
- Las tarjetas de cada sección usan el ícono en recuadro gris de las demás
  cards (se vuelve del color de la marca al pasar el cursor), título un poco
  más grande y tres columnas en pantallas anchas.
- Odoo, Llaves de API, Usuarios y Permisos pasan a `guide="inline"`: sin
  la card del tour, con los íconos dentro de su encabezado.
