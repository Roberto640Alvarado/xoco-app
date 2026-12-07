// Gráficas y tablas que arma Xoco IA (mismo contrato que xoco-api,
// src/ai-chat/services/ai-render-tools.ts). Viven aquí, compartidas, porque
// las dibujan dos features: el chat de Xoco IA y el informe semanal (donde
// se copian tal cual desde el chat).

export type AiValueFormat = "moneda" | "numero" | "porcentaje" | "texto";

export interface AiChart {
  titulo: string;
  tipo: "barras" | "lineas" | "area" | "pastel";
  etiquetas: string[];
  series: { nombre: string; valores: number[] }[];
  formato?: Exclude<AiValueFormat, "texto">;
  nota?: string;
}

export interface AiTable {
  titulo: string;
  columnas: { titulo: string; formato?: AiValueFormat }[];
  filas: (string | number | null)[][];
  nota?: string;
}
