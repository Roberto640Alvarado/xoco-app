"use client";

import { ReportChatPanel } from "@/features/ai-xoco/components/report-chat-panel";
import { WeeklyBoardView, type BoardAiPanelProps } from "@/features/weekly-reports/components/weekly-board-view";
import { useAuthStore } from "@/store/auth-store";

// Pizarra semanal (Super admin y Finanzas): donde se arma el informe de cada
// tienda. La página une las dos features: el informe (weekly-reports) y Xoco
// IA a la derecha, que es solo del Super admin (igual que en el menú y en la
// API).
function BoardAiPanel({ posConfigId, weekEnd, storeName, onAddToReport }: BoardAiPanelProps) {
  return <ReportChatPanel reportContext={{ posConfigId, weekEnd }} storeName={storeName} onAddToReport={onAddToReport} className="h-full" />;
}

export default function PizarraSemanalPage() {
  const isSuperAdmin = useAuthStore((state) => state.user?.role === "SUPER_ADMIN");
  return <WeeklyBoardView aiPanel={isSuperAdmin ? BoardAiPanel : undefined} />;
}
