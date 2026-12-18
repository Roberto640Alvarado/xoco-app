"use client";

import { useCallback, useRef, useState, type ComponentType } from "react";
import { parseAsInteger, parseAsString, useQueryStates } from "nuqs";
import { ClipboardPen, Store } from "lucide-react";
import { MonthNavigator } from "@/components/filters/month-navigator";
import { PageGuideBar } from "@/features/page-guide/components/page-guide-bar";
import { NoticeCard } from "@/design-system/components/notice-card";
import { ChocolateLoader } from "@/design-system/components/chocolate-loader";
import { useWeekOverview } from "../hooks/use-week-overview";
import { useWeeklyBoard } from "../hooks/use-weekly-board";
import { useWeeklyKpis } from "../hooks/use-weekly-kpis";
import { useWeeklyReportAccess } from "../hooks/use-weekly-report-access";
import type { ReportAiBlock } from "../lib/ai-blocks-to-content";
import { isAllStores } from "../lib/all-stores";
import { currentWeekEnd, isFriday, shiftDays, weekLabel } from "../lib/report-week";
import { BoardEditorSection } from "./board-editor-section";
import type { ReportEditorHandle } from "./report-editor";
import { StoreStatusSelect } from "./store-status-select";

/** Lo que recibe el panel de Xoco IA de la Pizarra (lo arma la página). */
export interface BoardAiPanelProps {
  posConfigId: number;
  weekEnd: string;
  storeName: string;
  onAddToReport: (blocks: ReportAiBlock[]) => void;
}

interface WeeklyBoardViewProps {
  /**
   * Panel de Xoco IA, columna lateral (solo Super admin). Lo inyecta la página
   * para que esta feature no dependa de la de Xoco IA.
   */
  aiPanel?: ComponentType<BoardAiPanelProps>;
}

/**
 * Pizarra semanal: Admin y Finanzas arman aquí el informe de cada tienda.
 * Arriba la semana (sábado a viernes); luego el informe en dos pasos
 * (escribir y elegir los números), con la barra de tienda (una o "Todas las
 * tiendas"), Vista previa y Publicar siempre a la vista. Xoco IA va en
 * una columna fija a la derecha en laptop y monitor, y debajo en celular.
 */
export function WeeklyBoardView({ aiPanel: AiPanel }: WeeklyBoardViewProps) {
  const [params, setParams] = useQueryStates({ tienda: parseAsInteger, semana: parseAsString });
  const thisWeek = currentWeekEnd();
  const weekEnd = isFriday(params.semana) ? params.semana : thisWeek;
  const overview = useWeekOverview(weekEnd);
  const posConfigId = params.tienda ?? overview.data?.[0]?.posConfigId ?? null;
  const forAll = isAllStores(posConfigId);
  // "Todas las tiendas": los números (y Xoco IA) se ven con una tienda de ejemplo.
  const [sampleId, setSampleId] = useState<number | null>(null);
  const exampleId = sampleId ?? overview.data?.find((store) => !isAllStores(store.posConfigId))?.posConfigId ?? null;
  const numbersStoreId = forAll ? exampleId : posConfigId;
  const board = useWeeklyBoard(posConfigId, weekEnd);
  const kpis = useWeeklyKpis(numbersStoreId, weekEnd);
  const access = useWeeklyReportAccess();
  const enabledIds = access.data ? new Set(access.data.enabledPosConfigIds) : null;
  const hiddenIds = enabledIds && overview.data ? new Set(overview.data.filter((store) => !enabledIds.has(store.posConfigId)).map((store) => store.posConfigId)) : undefined;
  const editorRef = useRef<ReportEditorHandle>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const [reloading, setReloading] = useState(false);

  const storeName = overview.data?.find((store) => store.posConfigId === numbersStoreId)?.storeName ?? (forAll ? "" : (board.data?.storeName ?? ""));
  const showAi = Boolean(AiPanel && storeName);
  const onAddToReport = useCallback((blocks: ReportAiBlock[]) => {
    editorRef.current?.insertAiBlocks(blocks);
    // Se regresa al editor para ver lo que se pegó.
    document.getElementById("informe-texto")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  // Xoco IA. Si hay espacio (laptop, monitor o menú cerrado): columna fija a la derecha, bajo la barra. Si no: debajo del informe.
  const aiAside =
    AiPanel && showAi && numbersStoreId !== null && !isAllStores(numbersStoreId) ? (
      <aside id="xoco-ia" aria-label="Xoco IA" data-tour="weekly-ai" className="h-[600px] scroll-mt-32 @4xl:sticky @4xl:top-32 @4xl:h-[calc(100dvh-8.75rem)]">
        <AiPanel key={`${numbersStoreId}-${weekEnd}`} posConfigId={numbersStoreId} weekEnd={weekEnd} storeName={storeName} onAddToReport={onAddToReport} />
      </aside>
    ) : undefined;
  const weekNavigator = (
    <MonthNavigator
      label={weekLabel(weekEnd)}
      previousLabel="Semana anterior"
      nextLabel="Semana siguiente"
      capitalizeLabel={false}
      onPrevious={() => void setParams({ semana: shiftDays(weekEnd, -7) })}
      onNext={() => void setParams({ semana: shiftDays(weekEnd, 7) })}
      nextDisabled={weekEnd >= thisWeek}
      className="h-9"
    />
  );
  /** Barra mínima mientras carga o si algo falla: título, tienda y semana. */
  const fallbackBar = (
    <section aria-label="Pizarra semanal" data-tour="report-header" className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-card px-3 py-2 shadow-xs sm:px-4">
      <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
        <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <ClipboardPen className="size-4" aria-hidden="true" />
        </span>
        Pizarra semanal
      </span>
      {weekNavigator}
      <div className="ml-auto">
        <PageGuideBar page="pizarra-semanal" variant="inline" />
      </div>
    </section>
  );
  const storeSelector = <StoreStatusSelect stores={overview.data} isLoading={overview.isLoading} value={posConfigId} onChange={(id) => void setParams({ tienda: id })} hiddenIds={hiddenIds} />;

  async function reload() {
    setReloading(true);
    try {
      await board.refetch();
      setReloadToken((token) => token + 1);
    } finally {
      setReloading(false);
    }
  }

  const noStores = overview.isSuccess && overview.data.length === 0;

  return (
    <div className="flex flex-col gap-4">
      {noStores ? (
        <>
          {fallbackBar}
          <NoticeCard tone="warning" icon={Store} title="No hay tiendas activas" description="El informe semanal se arma por tienda y Odoo no devolvió ninguna tienda activa." />
        </>
      ) : (
        <>
          <div className="flex min-w-0 flex-col gap-4">
            {board.isLoading || posConfigId === null ? (
              <div className="flex flex-col gap-4">
                {fallbackBar}
                <div className="flex min-h-[320px] items-center justify-center rounded-2xl border border-border bg-card">
                  <ChocolateLoader size="sm" label="Abriendo el informe…" />
                </div>
              </div>
            ) : board.isError || !board.data ? (
              <div className="flex flex-col gap-3">
                {storeSelector}
                <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                  {(board.error as { message?: string } | null)?.message ?? "No se pudo abrir el informe."}
                </p>
              </div>
            ) : (
              <BoardEditorSection
                key={`${board.data.posConfigId}-${board.data.weekEnd}-${reloadToken}`}
                ref={editorRef}
                board={board.data}
                kpis={kpis.data}
                kpisLoading={kpis.isLoading}
                kpisError={kpis.isError ? ((kpis.error as { message?: string }).message ?? "No se pudieron calcular los números.") : null}
                onReload={() => void reload()}
                isReloading={reloading}
                visibleToStore={!forAll && enabledIds ? enabledIds.has(board.data.posConfigId) : undefined}
                aside={aiAside}
                storeSelector={storeSelector}
                weekNavigator={weekNavigator}
                stores={overview.data}
                hiddenIds={hiddenIds}
                sampleStoreName={forAll ? storeName : undefined}
                sampleSelector={
                  forAll ? (
                    <StoreStatusSelect
                      stores={overview.data}
                      value={exampleId}
                      onChange={setSampleId}
                      includeAll={false}
                      ariaLabel="Tienda de ejemplo para los números"
                      className="h-8 min-w-[10rem] font-medium"
                    />
                  ) : undefined
                }
              />
            )}
          </div>
        </>
      )}
    </div>
  );
}
