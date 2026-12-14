# Inicio: sin anuncio de Xoco IA y toque navideño leve

## Objetivo

Quitar del inicio del Super admin la tarjeta "Nuevo · Xoco IA llegó a Xocolatísimo" y darle al saludo un detalle navideño discreto.

## Cambios realizados

- `home-view.tsx`: se eliminó `XocoIaAnnouncement` (y sus imports sin uso). Xoco IA sigue en el menú lateral.
- Nuevo `holiday-snow.tsx` (feature home):
  - `useHolidaySeason`: temporada del 1 de diciembre al 6 de enero, con la fecha de El Salvador.
  - `HolidaySnow`: 13 copos pequeños y translúcidos que caen despacio detrás del contenido del saludo (posiciones fijas, sin azar en el render; sin clics). Con "reducir movimiento" del sistema quedan 5 copos quietos.
  - `HolidayBadge`: pastilla dorada "Felices fiestas" con copo junto a la fecha.
- El saludo los muestra solo en temporada; el resto del año queda igual que antes.

## Razones del cambio

El anuncio de Xoco IA ya no era novedad. El detalle navideño es temporal y no distrae del contenido.

## Resultado final

tsc y eslint sin errores; revisado en escritorio y celular con la API simulada.
