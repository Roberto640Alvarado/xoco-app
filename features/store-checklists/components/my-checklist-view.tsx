"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, ConciergeBell, UserCog } from "lucide-react";
import { ChocolateLoader } from "@/design-system/components/chocolate-loader";
import { NoticeCard } from "@/design-system/components/notice-card";
import { SectionCard } from "@/design-system/components/section-card";
import { useChecklistDay } from "../hooks/use-checklist-day";
import { useSetChecklistMark } from "../hooks/use-set-checklist-mark";
import { formatDay, LEVEL_LABEL } from "../lib/checklist-format";
import type { ChecklistLevel, ChecklistStatus } from "../types/store-checklists.types";
import { ChecklistDayContent } from "./checklist-day-content";
import { LevelProgress } from "./level-progress";

/**
 * Lista de chequeo de hoy para la tienda (Vendedor), de un nivel: Servicio o
 * Administrador (cada uno en su opción del menú). Quien marca sale de la cuenta.
 */
export function MyChecklistView({ level }: { level: ChecklistLevel }) {
  const day = useChecklistDay({});
  const mark = useSetChecklistMark();
  const [error, setError] = useState<string | null>(null);
  const [highlight, setHighlight] = useState<string | null>(null);
  const current = day.data?.levels.find((candidate) => candidate.level === level);

  function goToBlock(blockKey: string) {
    document.getElementById(`bloque-${blockKey}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
    setHighlight(blockKey);
    window.setTimeout(() => setHighlight((value) => (value === blockKey ? null : value)), 2400);
  }

  // Desde la campana se llega con #bloque-<clave>: baja a ese bloque una vez que cargó la hoja.
  const loaded = Boolean(day.data);
  useEffect(() => {
    if (!loaded) return;
    const hash = window.location.hash;
    if (!hash.startsWith("#bloque-")) return;
    const frame = requestAnimationFrame(() => goToBlock(hash.slice("#bloque-".length)));
    return () => cancelAnimationFrame(frame);
  }, [loaded]);

  function handleMark(blockKey: string, itemId: string, status: ChecklistStatus | null, note?: string) {
    setError(null);
    mark.mutate({ blockKey, itemId, status, note }, { onError: (err) => setError((err as { message?: string }).message ?? "No se pudo guardar. Intenta de nuevo.") });
  }

  const savingKey = mark.isPending && mark.variables ? `${mark.variables.blockKey}:${mark.variables.itemId}` : null;

  return (
    <div className="flex flex-col gap-4">
      <SectionCard
        icon={level === "SERVICIO" ? ConciergeBell : UserCog}
        title={`Lista de ${LEVEL_LABEL[level]}`}
        description={day.data ? `${day.data.storeName} · ${formatDay(day.data.date)}` : "Lo que toca revisar hoy en la tienda."}
      >
        {current && <LevelProgress count={current} />}
      </SectionCard>

      {day.isLoading && <ChocolateLoader size="md" label="Cargando la lista de hoy…" delayed />}
      {day.isError && <NoticeCard tone="warning" icon={AlertTriangle} title="No se pudo cargar la lista" description={(day.error as { message?: string }).message ?? "Intenta de nuevo en un momento."} />}
      {error && (
        <p role="alert" className="rounded-xl bg-destructive/10 px-3 py-2.5 text-sm text-destructive">
          {error}
        </p>
      )}

      {day.data && (
        <ChecklistDayContent
          day={day.data}
          level={level}
          onMark={day.data.editable ? handleMark : undefined}
          savingKey={savingKey}
          highlightBlock={highlight}
          onGoToBlock={goToBlock}
          showTimes={false}
        />
      )}
    </div>
  );
}
