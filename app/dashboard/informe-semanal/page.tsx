import { MyWeeklyReportsView } from "@/features/weekly-reports/components/my-weekly-reports-view";
import { WeeklyReportAccessGate } from "@/features/weekly-reports/components/weekly-report-access-gate";

// Informe semanal de la tienda (Vendedor): lo que Admin/Finanzas publicaron
// para su tienda, solo si el Super admin la habilitó (Administración →
// Informe semanal). Toda la lógica vive en features/weekly-reports.
export default function InformeSemanalPage() {
  return (
    <WeeklyReportAccessGate>
      <MyWeeklyReportsView />
    </WeeklyReportAccessGate>
  );
}
