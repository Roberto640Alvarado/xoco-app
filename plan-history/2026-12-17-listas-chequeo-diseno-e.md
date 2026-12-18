# Listas de chequeo: tarjetas de la semana y card del cumplimiento

## Objetivo
Llevar a Listas de chequeo (Servicio y Administrador) el diseño de las demás
pantallas, sin volver a poner el tour (se quitó a pedido del usuario).

## Cambios realizados
- Vista Cumplimiento (Super admin y Finanzas): nuevas tarjetas
  `checklist-week-kpis.tsx` con Cumplimiento de la semana (% de actividades
  hechas), Listas completas ("12 de 21"), Marcadas en "No" y Sin llenar
  (días pasados sin marcas; hoy no cuenta). No cuentan los días futuros.
- "Semana por tienda" deja el `Panel` por la card con ícono, título y
  descripción; la semana se navega a la derecha y la cuadrícula y la
  leyenda van debajo.
- La vista de la tienda (Vendedor) y la Plantilla no cambian.
