import type { AiChart, AiTable } from "./ai-chat.types";

// Mismo contrato que xoco-api (src/ai-chat/services/ai-voice.service.ts,
// dto/ai-voice.dto.ts y utils/voice-entries.util.ts).

export type VoiceOption = "marin" | "cedar";
/** estandar = gpt-realtime mini · alta = gpt-realtime-2.1 (la que usa el panel). */
export type VoiceQuality = "estandar" | "alta";

export interface VoiceSession {
  /** Llamada guardada (privada) donde se va dejando la transcripción. */
  callId: string;
  /** Llave temporal de OpenAI (≈1 minuto, solo abre esta llamada). */
  clientSecret: string;
  expiresAt: number | null;
  model: string;
  voice: VoiceOption;
  quality: VoiceQuality;
  /** La llamada se corta sola al llegar a este tiempo. */
  maxMinutes: number;
  /** Se corta si nadie habla durante este tiempo. */
  idleSeconds: number;
}

/** Texto que Xoco dejó en pantalla para copiar (resumen, lista, mensaje redactado). */
export interface AiNote {
  titulo: string;
  contenido: string;
}

export type VoiceCard = { kind: "table"; table: AiTable } | { kind: "chart"; chart: AiChart } | { kind: "note"; note: AiNote };

export interface VoiceToolResult {
  output: string;
  isError: boolean;
  /** Solo herramientas de pantalla: lo que se agrega a la conversación. */
  card?: VoiceCard;
}

/** Una entrada de la conversación: lo dicho (con `final` mientras se transcribe) o una tarjeta. */
export type VoiceEntry =
  | { id: string; role: "user" | "assistant"; kind: "text"; text: string; final?: boolean }
  | ({ id: string; role: "assistant" } & VoiceCard);

export interface VoiceUsage {
  inputTextTokens: number;
  inputAudioTokens: number;
  cachedTextTokens: number;
  cachedAudioTokens: number;
  outputTextTokens: number;
  outputAudioTokens: number;
  responses: number;
  toolCalls: number;
  durationMs: number;
  status: "OK" | "ERROR" | "DETENIDA";
  errorMessage?: string;
  quality?: VoiceQuality;
}

export type VoiceCallStatus = "EN_CURSO" | "OK" | "DETENIDA" | "ERROR";

export interface VoiceCallSummary {
  id: string;
  title: string;
  status: VoiceCallStatus;
  durationMs: number;
  createdAt: string;
  updatedAt: string;
}

export interface VoiceCallDetail {
  id: string;
  title: string;
  status: VoiceCallStatus;
  durationMs: number;
  createdAt: string;
  entries: VoiceEntry[];
}

/** idle: sin llamada · connecting · listening: escucha · thinking: piensa o consulta datos · speaking: responde · ended · error. */
export type VoiceStatus = "idle" | "connecting" | "listening" | "thinking" | "speaking" | "ended" | "error";

/** Por qué terminó la llamada (para el mensaje final). */
export type VoiceEndReason = "user" | "time" | "idle" | "error";
