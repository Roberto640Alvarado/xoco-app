/**
 * Colores compartidos de las gráficas de comparación de períodos: el
 * período principal va en el color de la marca y el de referencia en gris
 * (dataviz: una referencia va neutra, no compite con el dato).
 */
export const PERIOD_A_COLOR = "var(--chart-1)";
export const PERIOD_B_COLOR = "color-mix(in oklab, var(--muted-foreground) 55%, transparent)";

/**
 * Una tienda = un color fijo por posición (identidad, nunca por ranking).
 * Es la paleta categórica validada con la skill de dataviz en claro y
 * oscuro (--series-1..5 en globals.css): cacao de la marca, azul, aqua,
 * ámbar y magenta.
 */
export const STORE_COLORS = ["var(--series-1)", "var(--series-2)", "var(--series-3)", "var(--series-4)", "var(--series-5)"];
