import { CalendarDays, CreditCard, LayoutGrid, Package, Receipt, Sparkles, Target, type LucideIcon } from "lucide-react";
import type { WeeklyReportSection } from "../types/weekly-reports.types";

export interface ReportSectionInfo {
  key: WeeklyReportSection;
  title: string;
  description: string;
  icon: LucideIcon;
}

/** Secciones de números del informe, en el orden en que las ve la tienda. */
export const REPORT_SECTIONS: ReportSectionInfo[] = [
  { key: "resumen", title: "Resumen de la semana", description: "Venta, clientes y ticket contra la semana pasada.", icon: LayoutGrid },
  { key: "destacados", title: "Lo más importante", description: "Frases cortas: qué subió, qué bajó, mejor día y producto estrella.", icon: Sparkles },
  { key: "metas", title: "Metas del mes", description: "Cuánto llevan, si van al ritmo y cuánto falta por día.", icon: Target },
  { key: "venta-diaria", title: "Venta por día", description: "Cada día de esta semana contra la pasada.", icon: CalendarDays },
  { key: "clientes-ticket", title: "Clientes y ticket por día", description: "Órdenes y ticket promedio de cada día contra la semana pasada.", icon: Receipt },
  { key: "pagos", title: "Cómo pagaron los clientes", description: "Efectivo, tarjetas (POS) y otros medios.", icon: CreditCard },
  { key: "productos", title: "Productos más vendidos", description: "El top de la semana con unidades y monto.", icon: Package },
];

export const ALL_REPORT_SECTIONS: WeeklyReportSection[] = REPORT_SECTIONS.map((section) => section.key);

/** Ordena y limpia una lista de secciones (sin repetidos, en el orden de la pantalla). */
export function orderSections(sections: readonly WeeklyReportSection[]): WeeklyReportSection[] {
  return ALL_REPORT_SECTIONS.filter((key) => sections.includes(key));
}
