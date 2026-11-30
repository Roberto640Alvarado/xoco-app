# Llaves de API (Administración)

## Objetivo
Que el Super admin genere y revoque llaves de API con acceso total para conectar otros sistemas, como el ERP.

## Cambios realizados
- Nueva pantalla `/dashboard/admin/llaves-api` y su tarjeta en Administración.
- Feature `features/api-keys/`: API, hooks de React Query, esquema Zod (mismas reglas que `CreateApiKeyDto`), modal para generar y tabla con revocación (usa `ConfirmDialog`).
- `features/page-guide/content.ts`: guía y tour de `admin-llaves-api`; Administración menciona la nueva sección.

## Razones del cambio
- La llave completa solo existe al generarla (la API guarda su hash), así que el modal la muestra una vez junto con la URL de la API, lista para copiar al ERP.
- Revocar pide confirmación porque el otro sistema pierde el acceso de inmediato.

## Resultado final
El Super admin genera una llave, la copia con la URL de la API y la pega en ERP → Integraciones → Xoco-app.
