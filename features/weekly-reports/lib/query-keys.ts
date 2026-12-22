// Llaves de React Query del informe semanal (un solo lugar para invalidar).
export const weeklyReportKeys = {
  all: ["weekly-reports"] as const,
  access: ["weekly-reports", "access"] as const,
  board: (posConfigId: number, weekEnd: string) => ["weekly-reports", "board", posConfigId, weekEnd] as const,
  week: (weekEnd: string) => ["weekly-reports", "week", weekEnd] as const,
  history: (posConfigId: number, page: number, limit: number, sort: string) => ["weekly-reports", "history", posConfigId, page, limit, sort] as const,
  kpis: (posConfigId: number, weekEnd: string) => ["weekly-reports", "kpis", posConfigId, weekEnd] as const,
  mineList: (page: number, limit: number) => ["weekly-reports", "mine", "list", page, limit] as const,
  mine: (id: string) => ["weekly-reports", "mine", "detail", id] as const,
};
