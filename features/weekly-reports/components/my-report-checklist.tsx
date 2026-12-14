"use client";

import { useState } from "react";
import { useToggleMyChecklistItem } from "../hooks/use-toggle-my-checklist-item";
import type { PublishedChecklistItem } from "../types/weekly-reports.types";
import { StoreChecklist } from "./store-checklist";

interface MyReportChecklistProps {
  reportId: string;
  items: PublishedChecklistItem[];
}

/**
 * Checklist del informe en la vista de la tienda: al marcar una tarea se
 * guarda al instante y se avisa que Admin y Finanzas ya recibieron la
 * notificación con el detalle.
 */
export function MyReportChecklist({ reportId, items }: MyReportChecklistProps) {
  const toggle = useToggleMyChecklistItem();
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function handleToggle(item: PublishedChecklistItem, done: boolean) {
    setError(null);
    setNotice(null);
    toggle.mutate(
      { reportId, itemId: item.id, done },
      {
        onSuccess: () => setNotice(done ? `Listo: avisamos a los administradores que cumpliste «${item.title}».` : `Desmarcaste «${item.title}».`),
        onError: (err) => setError((err as { message?: string }).message ?? "No se pudo guardar. Intenta de nuevo."),
      },
    );
  }

  return <StoreChecklist items={items} onToggle={handleToggle} pendingId={toggle.isPending ? (toggle.variables?.itemId ?? null) : null} notice={notice} errorMessage={error} />;
}
