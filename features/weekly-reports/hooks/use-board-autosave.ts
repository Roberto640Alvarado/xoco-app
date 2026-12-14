"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ApiError } from "@/lib/api/client";
import { saveWeeklyBoard } from "../api/weekly-reports.api";
import type { ChecklistItem, ReportDocument, WeeklyReportBoard, WeeklyReportSection } from "../types/weekly-reports.types";
import { useUpdateBoardCache } from "./use-update-board-cache";

/** Pausa al escribir antes de guardar. */
const SAVE_DELAY_MS = 1200;

export type SaveState = "idle" | "pending" | "saving" | "saved" | "conflict" | "error";

interface AutosaveTarget {
  posConfigId: number;
  weekEnd: string;
  /** Versión con la que se abrió el borrador (0 si todavía no existe). */
  version: number;
  /** Lo que ya tiene el borrador: se manda completo en cada guardado. */
  content: ReportDocument;
  sections: WeeklyReportSection[];
  checklist: ChecklistItem[];
}

/** Lo que se guarda: el texto del informe, las secciones de números marcadas y el checklist. */
export interface BoardDraft {
  content: ReportDocument;
  sections: WeeklyReportSection[];
  checklist: ChecklistItem[];
}

function isApiError(error: unknown): error is ApiError {
  return typeof error === "object" && error !== null && "status" in error;
}

/**
 * Guardado automático de la Pizarra. Guarda un momento después de dejar de
 * escribir, de uno en uno, siempre con la última versión que respondió el
 * servidor: si otro admin guardó antes, la API responde 409 y el estado pasa
 * a `conflict` (no se reintenta para no pisar su trabajo). Mientras haya algo
 * sin guardar, el navegador avisa antes de cerrar la pestaña.
 */
export function useBoardAutosave(target: AutosaveTarget) {
  const updateCache = useUpdateBoardCache();
  const [state, setState] = useState<SaveState>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);

  const versionRef = useRef(target.version);
  const latestRef = useRef<BoardDraft>({ content: target.content, sections: target.sections, checklist: target.checklist });
  const dirtyRef = useRef(false);
  const savingRef = useRef<Promise<WeeklyReportBoard | null> | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const conflictRef = useRef(false);

  /** Un guardado contra la API (sin reintentos): null si no se guardó. */
  const saveOnce = useCallback(async (): Promise<WeeklyReportBoard | null> => {
    const { content, sections, checklist } = latestRef.current;
    dirtyRef.current = false;
    setState("saving");
    try {
      const saved = await saveWeeklyBoard({ posConfigId: target.posConfigId, weekEnd: target.weekEnd, content, sections, checklist, version: versionRef.current });
      versionRef.current = saved.version;
      updateCache(saved);
      setLastSavedAt(new Date());
      setErrorMessage(null);
      setState(dirtyRef.current ? "pending" : "saved");
      return saved;
    } catch (error) {
      if (isApiError(error) && error.status === 409) {
        conflictRef.current = true;
        setState("conflict");
        setErrorMessage(error.message);
      } else {
        // Se reintenta en el próximo cambio (o al publicar).
        dirtyRef.current = true;
        setState("error");
        setErrorMessage(isApiError(error) ? error.message : "No se pudo guardar el informe.");
      }
      return null;
    }
  }, [target.posConfigId, target.weekEnd, updateCache]);

  const flush = useCallback(async (): Promise<WeeklyReportBoard | null> => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    // Un guardado a la vez: si hay uno en curso, se espera y se sigue.
    if (savingRef.current) await savingRef.current;
    let last: WeeklyReportBoard | null = null;
    // Si se escribió mientras se guardaba, se vuelve a guardar con la versión nueva.
    while (!conflictRef.current && dirtyRef.current) {
      const run = saveOnce();
      savingRef.current = run;
      const result = await run;
      savingRef.current = null;
      if (!result) return null;
      last = result;
    }
    return last;
  }, [saveOnce]);

  /** Programa un guardado con lo que cambió (el texto, las secciones, el checklist o varios). */
  const schedule = useCallback(
    (patch: Partial<BoardDraft>) => {
      if (conflictRef.current) return;
      latestRef.current = { ...latestRef.current, ...patch };
      dirtyRef.current = true;
      setState("pending");
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => void flush(), SAVE_DELAY_MS);
    },
    [flush],
  );

  // Aviso del navegador si se cierra la pestaña con cambios sin guardar.
  useEffect(() => {
    function onBeforeUnload(event: BeforeUnloadEvent) {
      if (dirtyRef.current || savingRef.current) event.preventDefault();
    }
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, []);

  // Al salir de esta tienda/semana se guarda lo pendiente.
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (dirtyRef.current && !conflictRef.current) void flush();
    };
  }, [flush]);

  return {
    state,
    errorMessage,
    lastSavedAt,
    schedule,
    flush,
    /** Versión vigente del borrador (la última que guardó este navegador). */
    currentVersion: () => versionRef.current,
    hasUnsavedChanges: () => dirtyRef.current || savingRef.current !== null,
  };
}
