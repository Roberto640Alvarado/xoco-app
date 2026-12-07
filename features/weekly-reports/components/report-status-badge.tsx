import { InfoBadge, type InfoBadgeTone } from "@/design-system/components/info-badge";
import type { WeeklyReportStatus } from "../types/weekly-reports.types";

export const STATUS_LABEL: Record<WeeklyReportStatus, string> = {
  SIN_EMPEZAR: "Sin empezar",
  BORRADOR: "Borrador",
  PUBLICADO: "Publicado",
  CAMBIOS_SIN_PUBLICAR: "Cambios sin publicar",
};

// Tonos del sistema de diseño: warning = espera algo (borrador, cambios por
// publicar), success = listo (publicado), neutral = sin empezar.
const STATUS_TONE: Record<WeeklyReportStatus, InfoBadgeTone> = {
  SIN_EMPEZAR: "neutral",
  BORRADOR: "warning",
  PUBLICADO: "success",
  CAMBIOS_SIN_PUBLICAR: "info",
};

export function ReportStatusBadge({ status, size = "md" }: { status: WeeklyReportStatus; size?: "sm" | "md" }) {
  return (
    <InfoBadge tone={STATUS_TONE[status]} dot size={size}>
      {STATUS_LABEL[status]}
    </InfoBadge>
  );
}
