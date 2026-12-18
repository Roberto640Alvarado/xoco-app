# Listas de chequeo: exportar a Excel

## Objetivo
Botón Exportar en Listas de chequeo (Servicio y Administrador) para Super admin y Finanzas.

## Cambios realizados
- `lib/checklist-export.ts` (`buildChecklistWeekSheets`): Excel de la semana que se está viendo, de la lista elegida.
  - Resumen: lista, semana y tiendas.
  - Por tienda: días completos, días con lista, hechas, no, sin marcar, total y % marcado (solo días que ya pasaron o hoy).
  - Por día: cada tienda y día con su estado (Completa / A medias / Con "No" / Sin llenar / Todavía no) y conteos.
  - Detalle: cada actividad de cada tienda y día con bloque, horario, estado (Hecho / No / Sin marcar), nota, quién la marcó y a qué hora. Se pide la hoja de cada tienda y día al exportar (de 6 en 6).
- `ChecklistAdminView`: `ExportExcelButton` en el encabezado, solo en la vista Cumplimiento. Archivo `lista-servicio-<inicio de semana>-<fecha>.xlsx`.
