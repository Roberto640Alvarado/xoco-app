"use client";

import { ArrowLeft, History, Loader2 } from "lucide-react";
import { parseAsString, useQueryState } from "nuqs";
import { useCallback, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ReportHeader } from "@/features/page-guide/components/report-header";
import { formatDateTime } from "@/lib/format";
import { useAuthStore } from "@/store/auth-store";
import { useLiveVoiceCall } from "../hooks/use-voice-call";
import { useRefreshVoiceCalls, useVoiceCallDetail } from "../hooks/use-voice-calls";
import { VoiceFeed } from "./voice-feed";
import { VoiceHistorySheet } from "./voice-history-sheet";
import { VoiceStage, type VoiceStageHandle } from "./voice-stage";

function duration(ms: number): string {
  const seconds = Math.round(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

/**
 * Xoco IA › Voz en vivo (solo Super admin): llamada con Xoco, el agente de
 * IA (OpenAI Realtime). A la izquierda la llamada; a la derecha la
 * conversación como chat, con las tablas, gráficas y notas que Xoco deja
 * para copiar. Cada llamada se guarda en "Tus llamadas" y solo la ve
 * quien la hizo.
 */
export function XocoVoiceView() {
  const stageRef = useRef<VoiceStageHandle>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [viewing, setViewing] = useQueryState("llamada", parseAsString);
  const refreshCalls = useRefreshVoiceCalls();
  const firstName = useAuthStore((state) => state.user?.name?.trim().split(/\s+/)[0]);

  const onLevel = useCallback((level: number) => stageRef.current?.setLevel(level), []);
  const call = useLiveVoiceCall({ onLevel, onSaved: refreshCalls });
  const saved = useVoiceCallDetail(call.active ? null : viewing);

  const showingSaved = Boolean(viewing) && !call.active;

  // Subtítulos: lo último que dijo Xoco y lo último que dijiste tú.
  const { caption, userCaption } = useMemo(() => {
    let assistant = "";
    let user = "";
    for (const entry of call.entries) {
      if (entry.kind !== "text") continue;
      if (entry.role === "assistant") assistant = entry.text;
      else if (entry.text) user = entry.text;
    }
    return { caption: assistant, userCaption: user };
  }, [call.entries]);

  const historyButton = (
    <Button type="button" variant="outline" size="sm" onClick={() => setHistoryOpen(true)} data-tour="voice-history" className="h-8 shrink-0 text-xs">
      <History className="size-4" aria-hidden="true" />
      Tus llamadas
    </Button>
  );

  function startCall() {
    void setViewing(null);
    // Voz fija: Marin con gpt-realtime-2.1 (la más natural).
    void call.start({ voice: "marin", quality: "alta", firstName });
  }

  return (
    <div className="flex flex-col gap-4">
      <ReportHeader page="voz-en-vivo" guide="inline" />

      <div className="grid gap-4 xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <VoiceStage
          ref={stageRef}
          status={call.status}
          active={call.active}
          muted={call.muted}
          elapsed={call.elapsed}
          maxMinutes={call.limits.maxMinutes}
          idleSeconds={call.limits.idleSeconds}
          activeTool={call.activeTool}
          error={call.error}
          endReason={call.endReason}
          caption={caption}
          userCaption={userCaption}
          onStart={startCall}
          onEnd={() => call.end("user")}
          onToggleMute={call.toggleMute}
        />

        {showingSaved ? (
          saved.isLoading ? (
            <div className="flex min-h-[420px] items-center justify-center rounded-3xl border border-border bg-card xl:min-h-[640px]">
              <Loader2 className="size-5 animate-spin text-muted-foreground" aria-label="Cargando llamada" />
            </div>
          ) : saved.isError || !saved.data ? (
            <VoiceFeed entries={[]} title="Llamada no encontrada" live={false} emptyText="Esa llamada no existe o ya se borró." actions={historyButton} />
          ) : (
            <VoiceFeed
              entries={saved.data.entries}
              title={saved.data.title}
              subtitle={`${formatDateTime(saved.data.createdAt)} · duró ${duration(saved.data.durationMs)}`}
              live={false}
              emptyText="Esta llamada no tiene conversación guardada."
              actions={
                <>
                  <Button type="button" variant="ghost" size="sm" onClick={() => void setViewing(null)} className="h-8 text-xs">
                    <ArrowLeft className="size-4" aria-hidden="true" />
                    Volver
                  </Button>
                  {historyButton}
                </>
              }
            />
          )
        ) : (
          <VoiceFeed
            entries={call.entries}
            title={call.active ? "Conversación en vivo" : "Conversación"}
            subtitle={call.active ? "Se guarda sola en Tus llamadas" : undefined}
            live
            emptyText="Aquí va quedando lo que digas, lo que responda Xoco y las tablas o notas que te deje para copiar."
            actions={historyButton}
          />
        )}
      </div>

      <VoiceHistorySheet
        open={historyOpen}
        onOpenChange={setHistoryOpen}
        selectedId={viewing}
        onSelect={(id) => void setViewing(id)}
        onDeleted={(id) => {
          if (id === viewing) void setViewing(null);
        }}
      />
    </div>
  );
}
