import { apiGet, apiPost } from "@/lib/api/client";
import type { NotificationsResponse } from "../types/notifications.types";

export function fetchNotifications(sinceMovements?: string) {
  return apiGet<NotificationsResponse>("/notifications", { params: sinceMovements ? { sinceMovements } : undefined });
}

/** Marca como leídas las notificaciones que el usuario abrió. */
export function markNotificationsRead(ids: string[]) {
  return apiPost<void>("/notifications/read", { ids });
}

/** Marca todas como leídas y devuelve la lista actualizada. */
export function markAllNotificationsRead(sinceMovements?: string) {
  return apiPost<NotificationsResponse>("/notifications/read-all", undefined, { params: sinceMovements ? { sinceMovements } : undefined });
}
