"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { callVoiceTool, createVoiceSession, exchangeVoiceSdp, recordVoiceUsage, saveVoiceCall } from "../api/ai-voice.api";
import type { VoiceCallStatus, VoiceCard, VoiceEndReason, VoiceEntry, VoiceOption, VoiceQuality, VoiceStatus, VoiceUsage } from "../types/ai-voice.types";

/** Eventos del servidor de OpenAI Realtime que usa la llamada (solo los campos que se leen). */
interface RealtimeEvent {
  type: string;
  item_id?: string;
  delta?: string;
  transcript?: string;
  call_id?: string;
  name?: string;
  arguments?: string;
  error?: { message?: string };
  response?: {
    usage?: {
      input_token_details?: {
        text_tokens?: number;
        audio_tokens?: number;
        cached_tokens_details?: { text_tokens?: number; audio_tokens?: number };
      };
      output_token_details?: { text_tokens?: number; audio_tokens?: number };
    };
  };
}

const EMPTY_USAGE = {
  inputTextTokens: 0,
  inputAudioTokens: 0,
  cachedTextTokens: 0,
  cachedAudioTokens: 0,
  outputTextTokens: 0,
  outputAudioTokens: 0,
  responses: 0,
  toolCalls: 0,
};

const TOOL_LABELS: Record<string, string> = {
  mostrar_tabla: "preparando la tabla",
  mostrar_grafica: "preparando la gráfica",
  mostrar_nota: "escribiendo la nota",
};

/** "xoco_ventas_por_tienda" → "consultando ventas por tienda". */
export function toolLabel(name: string): string {
  if (TOOL_LABELS[name]) return TOOL_LABELS[name];
  if (name.startsWith("odoo_")) return "consultando Odoo";
  return `consultando ${name.replace(/^xoco_/, "").replaceAll("_", " ")}`;
}

/** Se guarda unos segundos después del último cambio (y siempre al terminar). */
const SAVE_DELAY_MS = 4000;

function micErrorMessage(error: unknown): string {
  const name = error instanceof DOMException ? error.name : "";
  if (name === "NotAllowedError" || name === "SecurityError") return "Permite el uso del micrófono en el navegador para hablar con Xoco.";
  if (name === "NotFoundError") return "No se encontró un micrófono en este equipo.";
  return "No se pudo usar el micrófono.";
}

function apiErrorMessage(error: unknown): string {
  // Los errores del navegador (WebRTC, red) vienen en inglés y no le dicen nada al usuario.
  if (error instanceof DOMException || error instanceof TypeError) return "No se pudo conectar con Xoco. Intenta de nuevo.";
  if (error && typeof error === "object" && "message" in error && typeof (error as { message: unknown }).message === "string") {
    return (error as { message: string }).message;
  }
  return "No se pudo iniciar la llamada. Intenta de nuevo.";
}

interface UseVoiceCallOptions {
  /** Nivel de audio 0–1 en cada cuadro (el del micrófono al escuchar, el de Xoco al hablar), para la animación. */
  onLevel?: (level: number) => void;
  /** Cuando la llamada terminó y quedó guardada (para refrescar el historial). */
  onSaved?: () => void;
}

/**
 * Llamada de voz en vivo con Xoco (OpenAI Realtime por WebRTC): micrófono,
 * audio de respuesta, transcripción, herramientas (se ejecutan en la API),
 * corte por tiempo o silencio, guardado automático y gasto.
 */
export function useLiveVoiceCall({ onLevel, onSaved }: UseVoiceCallOptions = {}) {
  const [status, setStatus] = useState<VoiceStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [endReason, setEndReason] = useState<VoiceEndReason | null>(null);
  const [entries, setEntries] = useState<VoiceEntry[]>([]);
  const [muted, setMuted] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [limits, setLimits] = useState({ maxMinutes: 10, idleSeconds: 45 });
  const [activeTool, setActiveTool] = useState<string | null>(null);

  const pcRef = useRef<RTCPeerConnection | null>(null);
  const dcRef = useRef<RTCDataChannel | null>(null);
  const micRef = useRef<MediaStream | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const tickRef = useRef<number | null>(null);
  const startedAtRef = useRef(0);
  const lastActivityRef = useRef(0);
  const usageRef = useRef({ ...EMPTY_USAGE });
  const pendingToolsRef = useRef<Promise<void>[]>([]);
  const answeredCallsRef = useRef(new Set<string>());
  const speakingRef = useRef(false);
  const statusRef = useRef<VoiceStatus>("idle");
  const callIdRef = useRef<string | null>(null);
  const entriesRef = useRef<VoiceEntry[]>([]);
  const saveTimerRef = useRef<number | null>(null);
  const counterRef = useRef(0);
  const qualityRef = useRef<VoiceQuality>("alta");
  const onLevelRef = useRef(onLevel);
  const onSavedRef = useRef(onSaved);
  useEffect(() => {
    onLevelRef.current = onLevel;
    onSavedRef.current = onSaved;
  }, [onLevel, onSaved]);

  const changeStatus = useCallback((next: VoiceStatus) => {
    statusRef.current = next;
    setStatus(next);
  }, []);

  const touch = () => {
    lastActivityRef.current = Date.now();
  };

  const nextId = (prefix: string) => {
    counterRef.current += 1;
    return `${prefix}-${Date.now()}-${counterRef.current}`;
  };

  /** Guarda la llamada (transcripción y tarjetas) en el historial privado. */
  const persist = useCallback((callStatus: VoiceCallStatus) => {
    if (saveTimerRef.current !== null) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = null;
    const callId = callIdRef.current;
    if (!callId) return;
    const durationMs = startedAtRef.current ? Date.now() - startedAtRef.current : 0;
    saveVoiceCall(callId, { entries: entriesRef.current, durationMs, status: callStatus });
  }, []);

  // Cada cambio en la conversación se guarda solo, unos segundos después.
  useEffect(() => {
    entriesRef.current = entries;
    if (!callIdRef.current || entries.length === 0 || statusRef.current === "ended" || statusRef.current === "error" || statusRef.current === "idle") return;
    if (saveTimerRef.current !== null) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(() => persist("EN_CURSO"), SAVE_DELAY_MS);
  }, [entries, persist]);

  type TextEntry = Extract<VoiceEntry, { kind: "text" }>;

  /** Crea o actualiza lo dicho (por id del turno). */
  const upsertText = useCallback((id: string, role: TextEntry["role"], update: (current: TextEntry) => TextEntry) => {
    setEntries((current) => {
      const index = current.findIndex((entry) => entry.id === id);
      if (index === -1) return [...current, update({ id, role, kind: "text", text: "", final: false })];
      const existing = current[index];
      if (existing.kind !== "text") return current;
      const next = [...current];
      next[index] = update(existing);
      return next;
    });
  }, []);

  const addCard = useCallback((card: VoiceCard) => {
    setEntries((current) => [...current, { id: nextId("tarjeta"), role: "assistant", ...card }]);
  }, []);

  /** Manda el gasto (una sola vez por llamada) y deja los contadores en cero. */
  const flushUsage = useCallback((callStatus: VoiceUsage["status"], errorMessage?: string) => {
    const usage = usageRef.current;
    const durationMs = startedAtRef.current ? Date.now() - startedAtRef.current : 0;
    usageRef.current = { ...EMPTY_USAGE };
    if (usage.responses === 0 && usage.inputAudioTokens === 0) return;
    recordVoiceUsage({ ...usage, durationMs, status: callStatus, errorMessage, quality: qualityRef.current });
  }, []);

  const teardown = useCallback(() => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    if (tickRef.current !== null) window.clearInterval(tickRef.current);
    rafRef.current = null;
    tickRef.current = null;
    dcRef.current?.close();
    pcRef.current?.getSenders().forEach((sender) => sender.track?.stop());
    pcRef.current?.close();
    micRef.current?.getTracks().forEach((track) => track.stop());
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.srcObject = null;
    }
    void audioCtxRef.current?.close().catch(() => {});
    dcRef.current = null;
    pcRef.current = null;
    micRef.current = null;
    audioCtxRef.current = null;
    pendingToolsRef.current = [];
    answeredCallsRef.current = new Set();
    speakingRef.current = false;
    onLevelRef.current?.(0);
  }, []);

  const end = useCallback(
    (reason: VoiceEndReason = "user", message?: string) => {
      const wasActive = statusRef.current !== "idle" && statusRef.current !== "ended" && statusRef.current !== "error";
      teardown();
      if (wasActive) {
        const callStatus = reason === "error" ? "ERROR" : reason === "user" ? "OK" : "DETENIDA";
        flushUsage(callStatus, message);
        // Lo que quedaba a medias se guarda tal cual: ya no se va a completar.
        entriesRef.current = entriesRef.current.map((entry) => (entry.kind === "text" ? { ...entry, text: entry.text.trim(), final: true } : entry));
        setEntries(entriesRef.current);
        persist(callStatus);
        window.setTimeout(() => onSavedRef.current?.(), 1500);
      }
      setActiveTool(null);
      setEndReason(reason);
      if (reason === "error") {
        setError(message ?? "Se cortó la llamada.");
        changeStatus("error");
      } else {
        changeStatus("ended");
      }
    },
    [changeStatus, flushUsage, persist, teardown],
  );

  const send = (event: Record<string, unknown>) => {
    const channel = dcRef.current;
    if (channel?.readyState === "open") channel.send(JSON.stringify(event));
  };

  /** Ejecuta en la API la herramienta que pidió el modelo y le devuelve el resultado. */
  const runTool = (callId: string, name: string, rawArguments: string | undefined) => {
    if (answeredCallsRef.current.has(callId)) return;
    answeredCallsRef.current.add(callId);
    usageRef.current.toolCalls += 1;
    setActiveTool(toolLabel(name));
    changeStatus("thinking");
    touch();
    const task = (async () => {
      let output: string;
      try {
        const args = rawArguments ? (JSON.parse(rawArguments) as Record<string, unknown>) : {};
        const result = await callVoiceTool(name, args);
        output = result.isError ? `Error: ${result.output}` : result.output;
        if (result.card) addCard(result.card);
      } catch (toolError) {
        output = `Error: ${apiErrorMessage(toolError)}`;
      }
      send({ type: "conversation.item.create", item: { type: "function_call_output", call_id: callId, output } });
    })();
    pendingToolsRef.current.push(task);
  };

  const handleEvent = (event: RealtimeEvent) => {
    switch (event.type) {
      case "input_audio_buffer.speech_started":
        touch();
        speakingRef.current = false;
        changeStatus("listening");
        break;
      case "input_audio_buffer.speech_stopped":
        touch();
        changeStatus("thinking");
        break;
      case "input_audio_buffer.committed":
        if (event.item_id) upsertText(event.item_id, "user", (entry) => entry);
        break;
      case "conversation.item.input_audio_transcription.completed":
        if (event.item_id) upsertText(event.item_id, "user", (entry) => ({ ...entry, text: (event.transcript ?? "").trim(), final: true }));
        break;
      case "response.output_audio_transcript.delta":
        touch();
        speakingRef.current = true;
        setActiveTool(null);
        changeStatus("speaking");
        if (event.item_id) upsertText(event.item_id, "assistant", (entry) => ({ ...entry, text: entry.text + (event.delta ?? "") }));
        break;
      case "response.output_audio_transcript.done":
        if (event.item_id) upsertText(event.item_id, "assistant", (entry) => ({ ...entry, text: event.transcript ?? entry.text, final: true }));
        break;
      case "output_audio_buffer.stopped":
        touch();
        speakingRef.current = false;
        if (statusRef.current === "speaking") changeStatus("listening");
        break;
      case "response.function_call_arguments.done":
        if (event.call_id && event.name) runTool(event.call_id, event.name, event.arguments);
        break;
      case "response.done": {
        const usage = event.response?.usage;
        const tally = usageRef.current;
        tally.responses += 1;
        tally.inputTextTokens += usage?.input_token_details?.text_tokens ?? 0;
        tally.inputAudioTokens += usage?.input_token_details?.audio_tokens ?? 0;
        tally.cachedTextTokens += usage?.input_token_details?.cached_tokens_details?.text_tokens ?? 0;
        tally.cachedAudioTokens += usage?.input_token_details?.cached_tokens_details?.audio_tokens ?? 0;
        tally.outputTextTokens += usage?.output_token_details?.text_tokens ?? 0;
        tally.outputAudioTokens += usage?.output_token_details?.audio_tokens ?? 0;
        const pending = pendingToolsRef.current;
        if (pending.length > 0) {
          // Con todas las respuestas de las herramientas listas, Xoco sigue hablando.
          pendingToolsRef.current = [];
          void Promise.all(pending).then(() => send({ type: "response.create" }));
        } else if (!speakingRef.current && statusRef.current === "thinking") {
          changeStatus("listening");
        }
        break;
      }
      case "error":
        // Errores de un turno (ej. un evento inválido) no cortan la llamada.
        if (event.error?.message) console.warn("Xoco voz:", event.error.message);
        break;
      default:
        break;
    }
  };

  /** Nivel de audio para la animación: el del micrófono mientras escucha y el de Xoco mientras habla. */
  const startMeter = (mic: MediaStream, remote: MediaStream) => {
    try {
      const context = new AudioContext();
      audioCtxRef.current = context;
      const analyser = (stream: MediaStream) => {
        const node = context.createAnalyser();
        node.fftSize = 512;
        context.createMediaStreamSource(stream).connect(node);
        return node;
      };
      const micNode = analyser(mic);
      const remoteNode = analyser(remote);
      const buffer = new Uint8Array(micNode.fftSize);
      const read = (node: AnalyserNode) => {
        node.getByteTimeDomainData(buffer);
        let sum = 0;
        for (const value of buffer) sum += ((value - 128) / 128) ** 2;
        return Math.min(1, Math.sqrt(sum / buffer.length) * 4);
      };
      let smooth = 0;
      const frame = () => {
        const level = speakingRef.current ? read(remoteNode) : read(micNode);
        smooth = smooth * 0.7 + level * 0.3;
        onLevelRef.current?.(smooth);
        rafRef.current = requestAnimationFrame(frame);
      };
      rafRef.current = requestAnimationFrame(frame);
    } catch {
      // Sin medidor la llamada funciona igual.
    }
  };

  const start = useCallback(async (options: { voice: VoiceOption; quality: VoiceQuality; firstName?: string }) => {
    if (statusRef.current === "connecting" || statusRef.current === "listening" || statusRef.current === "thinking" || statusRef.current === "speaking") return;
    setError(null);
    setEndReason(null);
    setEntries([]);
    setMuted(false);
    setElapsed(0);
    setActiveTool(null);
    usageRef.current = { ...EMPTY_USAGE };
    callIdRef.current = null;
    entriesRef.current = [];
    startedAtRef.current = 0;
    qualityRef.current = options.quality;
    changeStatus("connecting");

    // Micrófono y sesión al mismo tiempo: así conecta más rápido.
    const micPromise = navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    const sessionPromise = createVoiceSession({ voice: options.voice, quality: options.quality });
    sessionPromise.catch(() => {});

    let mic: MediaStream;
    try {
      mic = await micPromise;
    } catch (micError) {
      setError(micErrorMessage(micError));
      changeStatus("error");
      return;
    }
    // Si colgaron mientras pedía el micrófono, no sigue.
    const stillConnecting = () => statusRef.current === "connecting";
    if (!stillConnecting()) {
      mic.getTracks().forEach((track) => track.stop());
      return;
    }
    micRef.current = mic;

    let pc: RTCPeerConnection | null = null;
    // La llamada sigue viva solo si nadie colgó ni empezó otra mientras se esperaba.
    const cancelled = () => pc === null || pcRef.current !== pc || pc.signalingState === "closed";
    try {
      const session = await sessionPromise;
      if (!stillConnecting() || micRef.current !== mic) return;
      callIdRef.current = session.callId;
      setLimits({ maxMinutes: session.maxMinutes, idleSeconds: session.idleSeconds });

      const peer = new RTCPeerConnection();
      pc = peer;
      pcRef.current = peer;
      const audio = new Audio();
      audio.autoplay = true;
      audioRef.current = audio;
      peer.ontrack = (trackEvent) => {
        const [remote] = trackEvent.streams;
        audio.srcObject = remote;
        void audio.play().catch(() => {});
        startMeter(mic, remote);
      };
      peer.onconnectionstatechange = () => {
        if (peer.connectionState === "failed") end("error", "Se perdió la conexión con Xoco.");
      };
      mic.getAudioTracks().forEach((track) => peer.addTrack(track, mic));

      const channel = peer.createDataChannel("oai-events");
      dcRef.current = channel;
      channel.onmessage = (message) => {
        try {
          handleEvent(JSON.parse(message.data as string) as RealtimeEvent);
        } catch {
          // Ignora mensajes que no son JSON.
        }
      };
      channel.onopen = () => {
        startedAtRef.current = Date.now();
        touch();
        // Xoco saluda apenas conecta, sin esperar a que hables.
        changeStatus("thinking");
        const greeting = options.firstName ? `Hola ${options.firstName}, ¿de qué quieres que hablemos hoy?` : "Hola, ¿de qué quieres que hablemos hoy?";
        send({
          type: "response.create",
          response: { instructions: `Saluda en una sola frase, cálida y natural, algo como: "${greeting}". Puedes variarlo un poco, sin presentarte de más.` },
        });
        tickRef.current = window.setInterval(() => {
          const seconds = Math.floor((Date.now() - startedAtRef.current) / 1000);
          setElapsed(seconds);
          if (seconds >= session.maxMinutes * 60) end("time");
          else if (statusRef.current === "listening" && Date.now() - lastActivityRef.current > session.idleSeconds * 1000) end("idle");
        }, 1000);
      };

      const offer = await peer.createOffer();
      await peer.setLocalDescription(offer);
      const answer = await exchangeVoiceSdp(session.clientSecret, offer.sdp ?? "");
      if (cancelled()) return;
      await peer.setRemoteDescription({ type: "answer", sdp: answer });
    } catch (startError) {
      // Si ya se colgó, el error es solo por haber cerrado la conexión: no se muestra.
      if (cancelled() && !stillConnecting()) return;
      end("error", apiErrorMessage(startError));
    }
    // handleEvent y startMeter leen refs; no hace falta recrear start.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [changeStatus, end]);

  const toggleMute = useCallback(() => {
    const track = micRef.current?.getAudioTracks()[0];
    if (!track) return;
    track.enabled = !track.enabled;
    setMuted(!track.enabled);
    touch();
  }, []);

  // Al salir de la pantalla o cerrar la pestaña: corta y registra el gasto.
  useEffect(() => {
    const onPageHide = () => {
      if (statusRef.current !== "idle" && statusRef.current !== "ended" && statusRef.current !== "error") end("user");
    };
    window.addEventListener("pagehide", onPageHide);
    return () => {
      window.removeEventListener("pagehide", onPageHide);
      onPageHide();
    };
  }, [end]);

  const active = status === "connecting" || status === "listening" || status === "thinking" || status === "speaking";
  return { status, active, error, endReason, entries, muted, elapsed, limits, activeTool, start, end, toggleMute };
}

/** Texto de toda la conversación para "Copiar todo". */
export function entriesToPlainText(entries: VoiceEntry[]): string {
  return entries
    .map((entry) => {
      if (entry.kind === "text") return `${entry.role === "user" ? "Tú" : "Xoco"}: ${entry.text}`;
      if (entry.kind === "note") return `${entry.note.titulo}\n${entry.note.contenido}`;
      if (entry.kind === "table") {
        const header = entry.table.columnas.map((column) => column.titulo).join("\t");
        const rows = entry.table.filas.map((row) => row.map((cell) => (cell === null ? "" : String(cell))).join("\t"));
        return [entry.table.titulo, header, ...rows].join("\n");
      }
      return `[Gráfica: ${entry.chart.titulo}]`;
    })
    .join("\n\n");
}
