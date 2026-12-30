"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowUp, ExternalLink, Lightbulb, Package, Target, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { XocoAgent } from "./xoco-agent";
import { AssistantMessage, UserBubble } from "./chat-message";
import { ProviderIcon } from "./provider-icon";
import { DictationButton } from "./dictation-button";
import { useAiChatConfig, useXocoChat } from "../hooks/use-xoco-chat";
import type { AiProviderKey, AiReportContext, ReportableBlock } from "../types/ai-chat.types";

const SUGGESTIONS = [
  {
    icon: TrendingUp,
    title: "Resumen de la semana",
    prompt: "Resume cómo le fue a la tienda esta semana contra la semana pasada: venta, órdenes y ticket promedio. Con una gráfica de venta por día.",
  },
  {
    icon: Package,
    title: "Productos estrella",
    prompt: "¿Cuáles fueron los 10 productos más vendidos de la tienda esta semana? En tabla, y dime qué cambió contra la semana pasada.",
  },
  {
    icon: Target,
    title: "¿Cómo vamos con la meta?",
    prompt: "¿Cómo va la tienda contra su meta de venta del mes y cuánto le falta vender por día para alcanzarla?",
  },
  {
    icon: Lightbulb,
    title: "Estrategias",
    prompt: "Con lo que pasó esta semana, dame de 3 a 5 estrategias concretas para que la tienda venda más la próxima semana.",
  },
];

interface ReportChatPanelProps {
  reportContext: AiReportContext;
  storeName: string;
  /** Lleva texto, gráficas o tablas de una respuesta al informe. */
  onAddToReport: (blocks: ReportableBlock[]) => void;
  className?: string;
}

/**
 * Xoco IA dentro de la Pizarra semanal: chat compacto que ya sabe qué tienda
 * y qué semana se está armando, y con "Copiar" y "Pegar en el informe" en cada respuesta.
 * Es el mismo chat (queda guardado en Xoco IA → Chat), sin adjuntos.
 */
export function ReportChatPanel({ reportContext, storeName, onAddToReport, className }: ReportChatPanelProps) {
  const { data: config, isLoading: configLoading } = useAiChatConfig();
  const [conversationId, setConversationId] = useState<string | null>(null);
  const context = useMemo(() => ({ posConfigId: reportContext.posConfigId, weekEnd: reportContext.weekEnd }), [reportContext.posConfigId, reportContext.weekEnd]);
  const { entries, isStreaming, isLoading, loadError, send, stop } = useXocoChat(conversationId, setConversationId, context);
  const [draft, setDraft] = useState("");
  const [chosen, setChosen] = useState<AiProviderKey | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const [dictationError, setDictationError] = useState<string | null>(null);

  /** Lo dictado se agrega al final de lo que ya estaba escrito, para revisarlo antes de enviar. */
  function appendDictation(text: string) {
    setDraft((current) => (current.trim() ? `${current.trimEnd()} ${text}` : text));
    setDictationError(null);
    inputRef.current?.focus();
  }

  const providers = config?.providers ?? [];
  const available = providers.filter((provider) => provider.available);
  const provider = providers.find((item) => item.key === chosen && item.available) ?? available[0];
  const noProviders = !configLoading && available.length === 0;

  useEffect(() => {
    const node = scrollRef.current;
    if (node) node.scrollTo({ top: node.scrollHeight, behavior: "smooth" });
  }, [entries]);

  function submit(text: string) {
    if (!provider || isStreaming || !text.trim()) return;
    void send(text, provider.key, provider.label);
    setDraft("");
    inputRef.current?.focus();
  }

  return (
    <section aria-label="Xoco IA" className={cn("flex min-h-0 flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-xs", className)}>
      <header className="flex items-center justify-between gap-2 border-b border-border/60 px-3 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <XocoAgent size={28} sparkles={false} mood={isStreaming ? "thinking" : "idle"} />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground">Xoco IA</p>
            <p className="truncate text-[11px] text-muted-foreground">Enfocada en {storeName}</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {available.length > 1 && (
            <div role="radiogroup" aria-label="Inteligencia artificial" className="flex items-center gap-0.5 rounded-full border border-border bg-muted/40 p-0.5">
              {available.map((item) => {
                const active = provider?.key === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    disabled={isStreaming}
                    onClick={() => setChosen(item.key)}
                    title={`${item.label} · ${item.model}`}
                    aria-label={item.label}
                    className={cn("flex h-6 w-7 items-center justify-center rounded-full transition-colors disabled:cursor-not-allowed", active ? "bg-background shadow-sm" : "opacity-60 hover:opacity-100")}
                  >
                    <ProviderIcon provider={item.key} className={cn("size-3.5", active && item.key === "claude" && "text-[#c15f3c] dark:text-[#e8a38a]")} />
                  </button>
                );
              })}
            </div>
          )}
          {conversationId && (
            <Link
              href={`/dashboard/ia-xoco/chat?c=${conversationId}`}
              target="_blank"
              className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-black/5 hover:text-foreground dark:hover:bg-white/5"
              aria-label="Abrir este chat en Xoco IA (otra pestaña)"
              title="Abrir en Xoco IA"
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </div>
      </header>

      <div ref={scrollRef} className="flex min-h-0 flex-1 flex-col overflow-y-auto px-3">
        <div className={cn("flex w-full flex-1 flex-col gap-4 py-4", entries.length === 0 && "justify-center")}>
          {isLoading ? (
            <p className="text-center text-sm text-muted-foreground">Abriendo chat…</p>
          ) : loadError ? (
            <p role="alert" className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              {loadError}
            </p>
          ) : entries.length === 0 ? (
            <div className="flex flex-col gap-3">
              <p className="text-center text-sm text-muted-foreground">
                {noProviders
                  ? "Xoco IA todavía no tiene llaves de Claude ni de OpenAI. Agrégalas en Xoco IA → Llaves de API."
                  : `Pregúntame por ${storeName} y esta semana. Lo que te sirva, cópialo o pégalo directo en el informe con «Pegar en el informe».`}
              </p>
              <div className="grid gap-2">
                {SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion.title}
                    type="button"
                    disabled={!provider}
                    onClick={() => submit(suggestion.prompt)}
                    className="flex items-center gap-2.5 rounded-xl border border-border px-3 py-2 text-left text-sm transition-colors hover:bg-muted/50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <suggestion.icon className="h-4 w-4 shrink-0 text-[#7b4a30] dark:text-[#d0996c]" aria-hidden="true" />
                    <span className="font-medium text-foreground">{suggestion.title}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            entries.map((entry) =>
              entry.role === "user" ? (
                <UserBubble key={entry.id} text={entry.text} conversationId={conversationId} />
              ) : (
                <AssistantMessage key={entry.id} entry={entry} onAddToReport={onAddToReport} />
              ),
            )
          )}
        </div>
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          submit(draft);
        }}
        className="m-2 rounded-2xl border border-border bg-card p-1.5 shadow-sm focus-within:border-foreground/20"
      >
        <label htmlFor="report-chat-input" className="sr-only">
          Pregunta para Xoco IA sobre {storeName}
        </label>
        <div className="flex items-end gap-1.5">
          <textarea
            ref={inputRef}
            id="report-chat-input"
            rows={1}
            value={draft}
            disabled={!provider}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault();
                submit(draft);
              }
            }}
            placeholder={provider ? `Pregunta sobre ${storeName}…` : configLoading ? "Cargando…" : "Falta una llave de IA"}
            className="block max-h-32 min-h-[2.25rem] w-full resize-none bg-transparent px-2 py-1.5 text-sm text-foreground [field-sizing:content] placeholder:text-muted-foreground focus:outline-none disabled:cursor-not-allowed"
          />
          <div className="mb-0.5">
            <DictationButton size="sm" onText={appendDictation} onError={setDictationError} disabled={!provider || isStreaming} />
          </div>
          {isStreaming ? (
            <button
              type="button"
              onClick={stop}
              aria-label="Detener respuesta"
              title="Detener"
              className="mb-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-black/5 dark:hover:bg-white/5"
            >
              <span className="size-4 rounded-[4px] bg-foreground" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!provider || !draft.trim()}
              aria-label="Enviar"
              className="mb-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-foreground text-background transition-opacity disabled:opacity-30"
            >
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </form>
      {dictationError && (
        <p role="alert" className="mx-3 mb-2 flex items-start gap-1.5 text-xs text-destructive">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {dictationError}
        </p>
      )}
    </section>
  );
}
