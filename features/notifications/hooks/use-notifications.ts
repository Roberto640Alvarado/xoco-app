"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/store/auth-store";
import { readLastSeen } from "@/features/inventory-movements/lib/last-seen";
import { fetchNotifications, markAllNotificationsRead, markNotificationsRead } from "../api/notifications.api";
import type { NotificationsResponse } from "../types/notifications.types";

/** Llave y "desde cuándo" de las notificaciones del usuario actual. */
function useNotificationsKey() {
  const user = useAuthStore((state) => state.user);
  // El Vendedor cuenta como novedad lo resuelto después de su última visita a Movimientos.
  const since = user?.role === "VENDEDOR" && user.email ? readLastSeen(user.email) : undefined;
  return { user, since, key: ["notifications", user?.id, since] as const };
}

/** Notificaciones del usuario (se actualizan cada minuto y al volver a la pestaña). */
export function useNotifications() {
  const { user, since, key } = useNotificationsKey();
  return useQuery({
    queryKey: key,
    queryFn: () => fetchNotifications(since),
    enabled: Boolean(user),
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
  });
}

/** Marca una o varias como leídas; la campana se actualiza al instante. */
export function useMarkNotificationsRead() {
  const queryClient = useQueryClient();
  const { key } = useNotificationsKey();
  return useMutation({
    mutationFn: (ids: string[]) => markNotificationsRead(ids),
    onMutate: (ids) => {
      const previous = queryClient.getQueryData<NotificationsResponse>(key);
      if (previous) {
        const items = previous.items.map((item) => (ids.includes(item.id) ? { ...item, read: true } : item));
        queryClient.setQueryData<NotificationsResponse>(key, { ...previous, items, unread: items.filter((item) => !item.read).length });
      }
      return { previous };
    },
    onError: (_error, _ids, context) => {
      if (context?.previous) queryClient.setQueryData(key, context.previous);
    },
  });
}

/** "Marcar todo como leído". */
export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();
  const { key, since } = useNotificationsKey();
  return useMutation({
    mutationFn: () => markAllNotificationsRead(since),
    onSuccess: (data) => queryClient.setQueryData(key, data),
  });
}
