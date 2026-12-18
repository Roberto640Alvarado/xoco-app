# Venta diaria: mismo diseño que Tráfico diario

## Objetivo
Aplicar en Ventas › Venta diaria el diseño de Tráfico diario.

## Cambios realizados
- `ReportHeader guide="inline"`.
- `lib/month-sales-stats.ts` y `daily-sales-kpis.tsx`: Venta a la fecha (con
  la meta), Alcance de meta (con lo que falta), Promedio por día contra el
  mes anterior (verde/ámbar con flecha) y Mejor día del mes. Reemplaza las
  tres StatTile.
- `daily-sales-comparison-chart.tsx` con `ChartContainer`: barras agrupadas
  por día del mes, mes reciente en café y el de referencia en gris.
- `store-daily-sales-chart.tsx` con `ChartContainer`: barras apiladas por
  tienda con la paleta validada (`STORE_COLORS` en `lib/chart-colors.ts`,
  compartida con Tráfico diario), leyenda y tooltip de shadcn.
- Las tres tablas por mes se quedan separadas, con la card nueva (ícono,
  mes y total), debajo de las gráficas como en Tráfico diario.
- Tour con los pasos nuevos.

## Resultado final
Encabezado, tarjetas, mes contra mes, venta por tienda y las tres tablas.
El Excel exporta lo mismo que antes.
