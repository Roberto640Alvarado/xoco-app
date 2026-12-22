// Mismo contrato que GET /notifications (xoco-api, NotificationsService).
export type NotificationTone = "info" | "warning" | "success" | "danger";
export type NotificationKind = "request" | "movement" | "report" | "checklist" | "chequeo";

export interface AppNotification {
  /** Lleva la versión del evento: si cambia, es otra notificación sin leer. */
  id: string;
  kind: NotificationKind;
  tone: NotificationTone;
  title: string;
  description: string;
  /** Comentario de quien lo reportó: se muestra aparte, en su recuadro. */
  note?: string | null;
  at: string;
  href: string;
  /** Ya la abrió este usuario. */
  read: boolean;
}

export interface NotificationsResponse {
  items: AppNotification[];
  total: number;
  /** Cuántas no ha leído (el globo de la campana). */
  unread: number;
}
