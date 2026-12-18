"use client";

import { createContext, useContext } from "react";
import { compareText, type CompareText } from "../lib/today-compare";

/** Textos de la comparación elegida, para que gráficas, leyendas y tarjetas de la sección los lean sin pasar props. */
export const CompareContext = createContext<CompareText>(compareText("semana"));

export function useCompareText(): CompareText {
  return useContext(CompareContext);
}
