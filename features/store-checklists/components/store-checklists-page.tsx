"use client";

import { useAuthStore } from "@/store/auth-store";
import type { ChecklistLevel } from "../types/store-checklists.types";
import { ChecklistAdminView } from "./checklist-admin-view";
import { MyChecklistView } from "./my-checklist-view";

/** Una lista (Servicio, Administrador, Encargado o Cajero): la tienda la llena; Admin y Finanzas ven el cumplimiento y la plantilla. */
export function StoreChecklistsPage({ level }: { level: ChecklistLevel }) {
  const role = useAuthStore((state) => state.user?.role);
  if (!role) return null;
  return role === "VENDEDOR" ? <MyChecklistView level={level} /> : <ChecklistAdminView level={level} />;
}
