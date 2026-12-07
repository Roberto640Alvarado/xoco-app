import { Inbox } from "lucide-react";
import { SectionCard } from "@/design-system/components/section-card";
import { WeeklyReportAccessPanel } from "@/features/weekly-reports/components/weekly-report-access-panel";

export default function AdminWeeklyReportPage() {
  return (
    <div className="flex flex-col gap-4">
      <SectionCard icon={Inbox} title="Informe semanal por tienda" description="Elige qué tiendas ven su Informe semanal: todas de una vez o una por una." />
      <WeeklyReportAccessPanel />
    </div>
  );
}
