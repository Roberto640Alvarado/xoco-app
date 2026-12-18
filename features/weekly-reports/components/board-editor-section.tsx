"use client";

import { PageGuideBar } from "@/features/page-guide/components/page-guide-bar";
import { forwardRef, useEffect, useRef, useState, type ReactNode } from "react";
import { AlertTriangle, BarChart3, Bot, CheckCircle2, ClipboardPen, CloudUpload, Eye, EyeOff, FileText, ListChecks, Loader2, PenLine, RefreshCw, Send, Store as StoreIcon, Undo2, X } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { CopyButton } from "@/design-system/components/copy-button";
import { NoticeCard } from "@/design-system/components/notice-card";
import { formatCurrency, formatDateTime, formatInteger } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useBoardAutosave, type SaveState } from "../hooks/use-board-autosave";
import { usePublishWeeklyReport } from "../hooks/use-publish-weekly-report";
import { useUnpublishWeeklyReport } from "../hooks/use-unpublish-weekly-report";
import { previewChecklist } from "../lib/checklist";
import { kpisToText } from "../lib/kpis-to-visuals";
import { isAllStores } from "../lib/all-stores";
import { ALL_REPORT_SECTIONS, REPORT_SECTIONS } from "../lib/report-sections";
import { weekLabel } from "../lib/report-week";
import type { ChecklistItem, ReportDocument, StorePublishResult, WeeklyReportBoard, WeeklyReportKpis, WeeklyReportSection, WeeklyReportSummary } from "../types/weekly-reports.types";
import { ChecklistEditor } from "./checklist-editor";
import { ReportEditor, type ReportEditorHandle } from "./report-editor";
import { ReportPreviewDialog } from "./report-preview-dialog";
import { ReportSectionsPicker } from "./report-sections-picker";
import { ReportStatusBadge } from "./report-status-badge";

/** "4:32 p. m." si fue hoy; si no, fecha y hora. */
function savedLabel(iso: string): string {
  const date = new Date(iso);
  const today = new Date();
  const sameDay = date.toDateString() === today.toDateString();
  return sameDay ? new Intl.DateTimeFormat("es-SV", { hour: "numeric", minute: "2-digit" }).format(date) : formatDateTime(iso);
}

function SaveIndicator({ state, savedAt, updatedAt }: { state: SaveState; savedAt: Date | null; updatedAt: string | null }) {
  if (state === "conflict" || state === "error") return null;
  if (state === "pending" || state === "saving") {
    return (
      <span role="status" className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
        {state === "saving" ? "Guardando…" : "Cambios sin guardar…"}
      </span>
    );
  }
  const when = state === "saved" && savedAt ? savedAt.toISOString() : updatedAt;
  return (
    <span role="status" title={when ? `Guardado el ${formatDateTime(when)}` : "Se guarda solo mientras escribes"} className="flex items-center gap-1.5 whitespace-nowrap text-xs text-muted-foreground">
      {when ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" /> : <PenLine className="h-3.5 w-3.5" aria-hidden="true" />}
      {/* Laptop: solo el ícono (la hora sale al pasar el cursor); celular y pantalla grande: con texto. */}
      <span className="lg:max-2xl:sr-only">{when ? `Guardado ${savedLabel(when)}` : "Se guarda solo"}</span>
    </span>
  );
}

interface StepSectionProps {
  step: number;
  icon: typeof FileText;
  title: string;
  description: string;
  aside?: ReactNode;
  tourId?: string;
  id?: string;
  /** Resalta el paso un momento (al llegar desde una notificación). */
  highlight?: boolean;
  children: ReactNode;
}

/** Un paso de la Pizarra: número, título, para qué sirve y su contenido. */
function StepSection({ step, icon: Icon, title, description, aside, tourId, id, highlight, children }: StepSectionProps) {
  return (
    <section id={id} aria-labelledby={`${id ?? `paso-${step}`}-titulo`} data-tour={tourId}
      className={cn("scroll-mt-40 rounded-2xl border bg-card p-4 shadow-xs transition-[border-color,box-shadow] duration-700 sm:p-5", highlight ? "border-primary shadow-[0_0_0_4px] shadow-primary/20" : "border-border")}
    >
      <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
            <Icon className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 id={`${id ?? `paso-${step}`}-titulo`} className="flex flex-wrap items-center gap-2 text-base font-semibold text-foreground">
              {title}
              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">Paso {step}</span>
            </h2>
            <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>
          </div>
        </div>
        {aside}
      </header>
      {children}
    </section>
  );
}

function wordCount(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

interface BoardEditorSectionProps {
  board: WeeklyReportBoard;
  kpis: WeeklyReportKpis | undefined;
  kpisLoading?: boolean;
  kpisError?: string | null;
  /** Xoco IA (solo Super admin): columna a la derecha bajo la barra en laptop y monitor; debajo en celular. */
  aside?: ReactNode;
  /** Recarga el borrador desde el servidor (tras un conflicto). */
  onReload: () => void;
  isReloading?: boolean;
  /** false si la tienda tiene el Informe semanal oculto (Administración). undefined mientras carga. */
  visibleToStore?: boolean;
  /** Selector de tienda (una o "Todas las tiendas"), va en la barra de arriba. */
  storeSelector: ReactNode;
  /** Flechas de semana anterior / siguiente, en la misma barra. */
  weekNavigator: ReactNode;
  /** Tiendas de la semana con su estado (para el resumen de "Todas las tiendas"). */
  stores?: WeeklyReportSummary[];
  /** Tiendas con el informe oculto (Administración). */
  hiddenIds?: ReadonlySet<number>;
  /** "Todas las tiendas": tienda cuyos números se muestran de ejemplo, y su selector. */
  sampleStoreName?: string;
  sampleSelector?: ReactNode;
}

type ConfirmKind = "publish" | "unpublish";

/**
 * El informe de una tienda y semana en la Pizarra. Arriba, fija, la barra
 * con el estado y las acciones (Vista previa, Copiar, Retirar, Publicar),
 * cada una con su confirmación. Debajo, tres pasos:
 *  1. Escribe el informe.
 *  2. Tareas para la tienda (checklist que la tienda marca; avisa en la campana).
 *  3. Marca las secciones de números que se agregan.
 * Xoco IA va aparte (columna lateral en laptop y monitor; la arma WeeklyBoardView).
 * Se monta de nuevo (key) al cambiar de tienda, de semana o al recargar.
 */
export const BoardEditorSection = forwardRef<ReportEditorHandle, BoardEditorSectionProps>(function BoardEditorSection(
  { board, kpis, kpisLoading, kpisError, aside, onReload, isReloading, visibleToStore, storeSelector, weekNavigator, stores = [], hiddenIds, sampleStoreName, sampleSelector },
  editorRef,
) {
  // `?? todas`: por si la API todavía no manda las secciones.
  const initialSections = board.sections ?? ALL_REPORT_SECTIONS;
  const initialChecklist = board.checklist ?? [];
  const autosave = useBoardAutosave({ posConfigId: board.posConfigId, weekEnd: board.weekEnd, version: board.version, content: board.content, sections: initialSections, checklist: initialChecklist });
  const publish = usePublishWeeklyReport();
  const unpublish = useUnpublishWeeklyReport();
  const [sections, setSections] = useState<WeeklyReportSection[]>(initialSections);
  // El checklist lo maneja ChecklistEditor; aquí solo la última versión, para la vista previa y la confirmación.
  const checklistRef = useRef<ChecklistItem[]>(initialChecklist);
  const [tasks, setTasks] = useState(() => previewChecklist(initialChecklist));
  const [confirm, setConfirm] = useState<ConfirmKind | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [preview, setPreview] = useState<ReportDocument | null>(null);
  const [publishText, setPublishText] = useState("");

  const [storeResults, setStoreResults] = useState<{ action: ConfirmKind; results: StorePublishResult[] } | null>(null);
  const forAll = isAllStores(board.posConfigId);
  const republish = board.status === "CAMBIOS_SIN_PUBLICAR";
  const published = board.status === "PUBLICADO" || republish;
  const done = board.status === "PUBLICADO";
  const canPublish = board.id !== null && !done && autosave.state !== "conflict";
  const publishLabel = forAll ? (republish ? "Publicar cambios a todas" : "Publicar a todas") : republish ? "Publicar cambios" : "Publicar";
  // "Todas": qué tiendas ya tenían su propio informe (se reemplaza) y cuáles lo tienen oculto.
  const replacedStores = stores.filter((store) => store.status !== "SIN_EMPEZAR");
  const hiddenStores = stores.filter((store) => hiddenIds?.has(store.posConfigId));

  // Desde la campana ("…cumplió: tarea") se llega con #checklist: se baja a las tareas y se resaltan.
  const [highlightChecklist, setHighlightChecklist] = useState(false);
  useEffect(() => {
    if (window.location.hash !== "#checklist") return;
    const frame = requestAnimationFrame(() => {
      document.getElementById("checklist")?.scrollIntoView({ behavior: "smooth", block: "start" });
      setHighlightChecklist(true);
    });
    const timer = window.setTimeout(() => setHighlightChecklist(false), 2600);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, []);

  function editorHandle(): ReportEditorHandle | null {
    return editorRef && "current" in editorRef ? editorRef.current : null;
  }

  function changeSections(next: WeeklyReportSection[]) {
    setSections(next);
    autosave.schedule({ sections: next });
  }

  function changeChecklist(next: ChecklistItem[]) {
    checklistRef.current = next;
    autosave.schedule({ checklist: next });
  }

  function openConfirm(kind: ConfirmKind) {
    setActionError(null);
    publish.reset();
    unpublish.reset();
    if (kind === "publish") {
      setPublishText(editorHandle()?.getText() ?? "");
      setTasks(previewChecklist(checklistRef.current));
    }
    // Desde la vista previa: se cierra y queda solo la confirmación.
    setPreview(null);
    setConfirm(kind);
  }

  function openPreview() {
    setTasks(previewChecklist(checklistRef.current));
    setPreview(editorHandle()?.getContent() ?? board.content);
  }

  async function handlePublish() {
    setActionError(null);
    // Primero se guarda lo último que se escribió: se publica exactamente eso.
    const saved = await autosave.flush();
    const id = saved?.id ?? board.id;
    if (autosave.hasUnsavedChanges() || !id) {
      setActionError("No se pudo guardar el último cambio. Revisa tu conexión e intenta de nuevo.");
      return;
    }
    publish.mutate(
      { id, version: autosave.currentVersion() },
      {
        onSuccess: (result) => {
          setConfirm(null);
          setPreview(null);
          setStoreResults(result.storeResults ? { action: "publish", results: result.storeResults } : null);
        },
        onError: (error) => setActionError((error as { message?: string }).message ?? "No se pudo publicar."),
      },
    );
  }

  function handleUnpublish() {
    if (!board.id) return;
    setActionError(null);
    unpublish.mutate(board.id, {
      onSuccess: (result) => {
        setConfirm(null);
        setStoreResults(result.storeResults ? { action: "unpublish", results: result.storeResults } : null);
      },
      onError: (error) => setActionError((error as { message?: string }).message ?? "No se pudo retirar la publicación."),
    });
  }

  function reportText(): string {
    const header = `Informe semanal · ${board.storeName} · ${weekLabel(board.weekEnd)}`;
    const numbers = kpis && sections.length > 0 ? kpisToText(kpis, { money: formatCurrency, integer: formatInteger }) : "";
    const body = editorHandle()?.getText() ?? "";
    return [header, numbers, body].filter(Boolean).join("\n\n");
  }

  const chosenSections = REPORT_SECTIONS.filter((section) => sections.includes(section.key));
  const words = wordCount(publishText);

  return (
    <div className="flex flex-col gap-4">
      {/* Barra de acciones: siempre a la vista mientras se baja por la página. */}
      <section
        aria-label="Estado y acciones del informe"
        data-tour="report-header"
        className="sticky top-14 z-20 flex flex-col gap-3 rounded-2xl border border-border bg-card/95 px-3 py-2 shadow-sm backdrop-blur sm:px-4 lg:flex-row lg:items-center lg:justify-between supports-[backdrop-filter]:bg-card/85"
      >
        {/* Izquierda: título, tienda, semana, estado y guardado (encabezado y barra en una sola tarjeta). */}
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
          <span className="flex items-center gap-2" title="Pizarra semanal: arma y publica el informe de la semana de cada tienda.">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <ClipboardPen className="size-4" aria-hidden="true" />
            </span>
            <span className="hidden text-sm font-semibold text-foreground 2xl:inline">Pizarra semanal</span>
          </span>
          <div className="min-w-0 flex-1 sm:flex-none">{storeSelector}</div>
          {/* En celular la semana va en su propia fila, a lo ancho. */}
          <div className="w-full sm:w-auto [&>*]:w-full [&>*]:justify-between sm:[&>*]:w-auto">{weekNavigator}</div>
          <ReportStatusBadge status={board.status} />
          <SaveIndicator state={autosave.state} savedAt={autosave.lastSavedAt} updatedAt={board.updatedAt} />
        </div>
        {/* Derecha: acciones. En celular ocupan todo el ancho, repartidas. */}
        <div className="flex w-full flex-wrap items-center gap-2 lg:w-auto lg:flex-nowrap lg:justify-end">
          <Button type="button" variant="outline" size="sm" onClick={openPreview} data-tour="weekly-preview" className="flex-1 lg:flex-none">
            <Eye className="h-4 w-4" aria-hidden="true" />
            Vista previa
          </Button>
          <CopyButton value={reportText} label="Copiar" variant="outline" size="sm" className="flex-1 lg:flex-none" />
          {published && (
            <Button type="button" variant="outline" size="sm" onClick={() => openConfirm("unpublish")} className="flex-1 text-destructive hover:text-destructive lg:flex-none">
              <Undo2 className="h-4 w-4" aria-hidden="true" />
              Retirar
            </Button>
          )}
          <Button type="button" size="sm" disabled={!canPublish || publish.isPending} onClick={() => openConfirm("publish")} className="w-full sm:w-auto sm:flex-1 lg:flex-none">
            {done ? <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> : republish ? <CloudUpload className="h-4 w-4" aria-hidden="true" /> : <Send className="h-4 w-4" aria-hidden="true" />}
            {done ? "Publicado" : publishLabel}
          </Button>
          <PageGuideBar page="pizarra-semanal" variant="inline" />
        </div>
      </section>

      {/* @container: el chat pasa al lado según el ancho que de verdad queda (menú abierto o cerrado), no solo el de la pantalla. */}
      <div className="@container">
        <div className={cn("grid items-start gap-4", aside && "@4xl:grid-cols-[minmax(0,1fr)_320px] @6xl:grid-cols-[minmax(0,1fr)_400px]")}>
          <div className="flex min-w-0 flex-col gap-4">
            {board.publishedAt && (
              <p className="-mt-1 px-1 text-xs text-muted-foreground">
                {forAll
                  ? republish
                    ? "Hay cambios que las tiendas todavía no ven. "
                    : "Ya se mandó a las tiendas. "
                  : republish
                    ? "Hay cambios que la tienda todavía no ve. "
                    : "La tienda ya ve este informe. "}
                Publicado el {formatDateTime(board.publishedAt)}
                {board.publishedByEmail ? ` por ${board.publishedByEmail}` : ""}.
              </p>
            )}

            {forAll && (
              <NoticeCard
                tone="info"
                icon={StoreIcon}
                title="Un informe para todas las tiendas"
                description={`Lo que escribas y las secciones que marques se mandan a las ${stores.length} tiendas, cada una con sus propios números. Si una tienda ya tenía su informe esta semana, se reemplaza.`}
              />
            )}

            {storeResults && (
              <NoticeCard
                tone={storeResults.results.every((result) => result.ok) ? "success" : "warning"}
                icon={storeResults.results.every((result) => result.ok) ? CheckCircle2 : AlertTriangle}
                title={`${storeResults.action === "publish" ? "Publicado" : "Retirado"} en ${storeResults.results.filter((result) => result.ok).length} de ${storeResults.results.length} tiendas`}
                description={
                  storeResults.results.some((result) => !result.ok)
                    ? `No se pudo en: ${storeResults.results
                        .filter((result) => !result.ok)
                        .map((result) => `${result.storeName}${result.message ? ` (${result.message})` : ""}`)
                        .join(", ")}. Puedes volver a intentarlo.`
                    : storeResults.results.map((result) => result.storeName).join(", ") || "No había tiendas con el informe publicado."
                }
                action={
                  <Button type="button" variant="ghost" size="icon-sm" onClick={() => setStoreResults(null)} aria-label="Cerrar aviso">
                    <X className="size-4" aria-hidden="true" />
                  </Button>
                }
              />
            )}

            {autosave.state === "conflict" && (
              <NoticeCard
                tone="warning"
                icon={AlertTriangle}
                title="Otro usuario cambió este informe"
                description="Tus últimos cambios no se guardaron para no borrar los suyos. Carga la versión más reciente y vuelve a hacerlos."
                action={
                  <Button type="button" variant="secondary" size="sm" onClick={onReload} disabled={isReloading}>
                    <RefreshCw className={isReloading ? "h-4 w-4 animate-spin" : "h-4 w-4"} aria-hidden="true" />
                    Cargar la última versión
                  </Button>
                }
              />
            )}
            {autosave.state === "error" && (
              <p role="alert" className="flex flex-wrap items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="min-w-0 flex-1">No se guardó: {autosave.errorMessage}</span>
                <Button type="button" variant="outline" size="xs" onClick={() => void autosave.flush()}>
                  Reintentar
                </Button>
              </p>
            )}

            <StepSection
              step={1}
              id="informe-texto"
              icon={FileText}
              title="Escribe el informe"
              description="Logros, estrategias y pendientes para la tienda. Se guarda solo."
              tourId="weekly-editor"
              aside={
                aside ? (
                  // En laptop y monitor Xoco IA ya está a la derecha; aquí solo en pantallas chicas.
                  <a href="#xoco-ia" className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "@4xl:hidden")}>
                    <Bot className="h-4 w-4" aria-hidden="true" />
                    Pedirle ideas a Xoco IA
                  </a>
                ) : undefined
              }
            >
              <ReportEditor ref={editorRef} initialContent={board.content} onChange={(content) => autosave.schedule({ content })} />
            </StepSection>

            <StepSection
              step={2}
              id="checklist"
              icon={ListChecks}
              title="Tareas para la tienda"
              description={
                forAll
                  ? "Checklist que cada tienda verá en su informe y marcará al cumplir. El avance se ve en la Pizarra de cada tienda."
                  : "Checklist que la tienda verá en su informe. Al marcar una tarea, te llega el aviso a la campana."
              }
              tourId="weekly-checklist"
              highlight={highlightChecklist}
            >
              <ChecklistEditor initialValue={initialChecklist} onChange={changeChecklist} checks={board.checklistChecks} published={Boolean(board.publishedAt)} forAll={forAll} />
            </StepSection>

            <StepSection
              step={3}
              icon={BarChart3}
              title="Información de la semana"
              description="Los números de la tienda por sección. Marca con «Agregar al informe» las que verá la tienda; enrolla las que no necesites ver."
              tourId="weekly-kpis"
            >
              {forAll && sampleSelector && (
                <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl bg-muted/50 px-3 py-2 text-sm">
                  <span className="text-muted-foreground">Números de ejemplo:</span>
                  {sampleSelector}
                  <span className="text-xs text-muted-foreground">Cada tienda recibe los suyos.</span>
                </div>
              )}
              <ReportSectionsPicker kpis={kpis} isLoading={kpisLoading} errorMessage={kpisError} value={sections} onChange={changeSections} />
              <p className="mt-3 text-[11px] text-muted-foreground">Los números salen solos de los reportes del panel. Al publicar se guardan tal como estén ese día.</p>
            </StepSection>
          </div>
          {aside}
        </div>
      </div>

      <ReportPreviewDialog
        open={preview !== null}
        onOpenChange={(open) => !open && setPreview(null)}
        storeName={forAll ? (sampleStoreName ?? "cada tienda") : board.storeName}
        title={forAll ? `Así lo verá cada tienda (ejemplo: ${sampleStoreName ?? "una tienda"})` : undefined}
        weekEnd={board.weekEnd}
        kpis={kpis}
        sections={sections}
        content={preview ?? board.content}
        checklist={tasks}
        visibleToStore={forAll ? undefined : visibleToStore}
        onPublish={canPublish ? () => openConfirm("publish") : undefined}
        publishLabel={publishLabel}
      />

      <ConfirmDialog
        open={confirm === "publish"}
        onOpenChange={(open) => !open && setConfirm(null)}
        title={forAll ? `¿Publicar a las ${stores.length} tiendas?` : republish ? `¿Publicar los cambios a ${board.storeName}?` : `¿Publicar el informe a ${board.storeName}?`}
        description={
          forAll
            ? "Cada tienda lo verá en su Informe semanal con sus propios números y recibirá un aviso en la campana."
            : republish
              ? "La tienda verá esta nueva versión en su Informe semanal en lugar de la anterior."
              : "La tienda lo verá en su Informe semanal y recibirá un aviso en la campana."
        }
        confirmLabel={publishLabel}
        onConfirm={() => void handlePublish()}
        isLoading={publish.isPending}
        errorMessage={actionError}
      >
        <ul className="flex flex-col gap-2 rounded-xl border border-border bg-muted/40 p-3 text-sm">
          <li className="flex items-start gap-2">
            <FileText className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <span>{words > 0 ? `Texto del informe (${formatInteger(words)} ${words === 1 ? "palabra" : "palabras"})` : "Sin texto: solo se publicarán los números."}</span>
          </li>
          <li className="flex items-start gap-2">
            <BarChart3 className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <span>
              {chosenSections.length > 0
                ? `${chosenSections.length} ${chosenSections.length === 1 ? "sección" : "secciones"} de números: ${chosenSections.map((section) => section.title).join(", ")}.`
                : "Sin secciones de números."}
            </span>
          </li>
          <li className="flex items-start gap-2">
            <ListChecks className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <span>{tasks.length > 0 ? `${tasks.length} ${tasks.length === 1 ? "tarea" : "tareas"} para la tienda: ${tasks.map((task) => task.title).join(", ")}.` : "Sin tareas para la tienda."}</span>
          </li>
          <li className="flex items-start gap-2 text-muted-foreground">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>Los números se guardan tal como están hoy.</span>
          </li>
          {forAll && (
            <li className="flex items-start gap-2">
              <StoreIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <span>Tiendas: {stores.map((store) => store.storeName).join(", ")}.</span>
            </li>
          )}
          {forAll && replacedStores.length > 0 && (
            <li className="flex items-start gap-2 text-amber-800 dark:text-amber-200">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>Se reemplaza el informe que ya tenían: {replacedStores.map((store) => store.storeName).join(", ")}.</span>
            </li>
          )}
          {forAll && hiddenStores.length > 0 && (
            <li className="flex items-start gap-2 text-amber-800 dark:text-amber-200">
              <EyeOff className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>Lo tienen oculto y no lo verán hasta que las habiliten: {hiddenStores.map((store) => store.storeName).join(", ")}.</span>
            </li>
          )}
          {!forAll && visibleToStore === false && (
            <li className={cn("flex items-start gap-2 text-amber-800 dark:text-amber-200")}>
              <EyeOff className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>{board.storeName} tiene el informe oculto: no lo verá hasta que la habiliten.</span>
            </li>
          )}
        </ul>
      </ConfirmDialog>

      <ConfirmDialog
        open={confirm === "unpublish"}
        onOpenChange={(open) => !open && setConfirm(null)}
        title={forAll ? "¿Retirar el informe de todas las tiendas?" : `¿Retirar el informe de ${board.storeName}?`}
        description={
          forAll
            ? "Se quita la publicación de esta semana en todas las tiendas que la tengan, también si la publicaron por separado. Los borradores se quedan."
            : "La tienda deja de verlo en su Informe semanal. El borrador se queda aquí y lo puedes volver a publicar cuando quieras."
        }
        confirmLabel="Sí, retirar"
        variant="destructive"
        onConfirm={handleUnpublish}
        isLoading={unpublish.isPending}
        errorMessage={actionError}
      />
    </div>
  );
});
