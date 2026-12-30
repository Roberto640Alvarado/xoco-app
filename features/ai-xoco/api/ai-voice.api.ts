import { apiClient, apiGet, apiPost } from "@/lib/api/client";
import { useAuthStore } from "@/store/auth-store";
import type { VoiceCallDetail, VoiceCallStatus, VoiceCallSummary, VoiceEntry, VoiceOption, VoiceQuality, VoiceSession, VoiceToolResult, VoiceUsage } from "../types/ai-voice.types";

const VOICE = "/ai-chat/voice";
const OPENAI_CALLS_URL = "https://api.openai.com/v1/realtime/calls";

/** Abre la llamada: la guarda en el historial y trae una llave temporal con todo configurado. */
export function createVoiceSession(options: { voice: VoiceOption; quality: VoiceQuality }) {
  return apiPost<VoiceSession>(`${VOICE}/session`, options);
}

/** Pasa a texto lo que se dictó con el micrófono en el chat (audio en base64). */
export function transcribeDictation(audio: string, mimeType: string) {
  return apiPost<{ text: string }>(`${VOICE}/dictation`, { audio, mimeType });
}

/** Ejecuta en la API la herramienta que pidió el modelo (datos o una tarjeta de pantalla). */
export function callVoiceTool(name: string, args: Record<string, unknown>) {
  return apiPost<VoiceToolResult>(`${VOICE}/tools`, { name, arguments: args });
}

/**
 * POST/PUT con `keepalive`: llega aunque se cierre la pestaña justo en ese
 * momento (por eso no usa axios).
 */
function sendKeepalive(method: "POST" | "PUT", path: string, body: unknown): void {
  const token = useAuthStore.getState().accessToken;
  if (!token) return;
  void fetch(`${process.env.NEXT_PUBLIC_API_URL}${path}`, {
    method,
    keepalive: true,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).catch(() => {});
}

export function recordVoiceUsage(usage: VoiceUsage): void {
  sendKeepalive("POST", `${VOICE}/usage`, usage);
}

/** Guarda la transcripción y las tarjetas (solo lo ya dicho por completo). */
export function saveVoiceCall(callId: string, payload: { entries: VoiceEntry[]; durationMs: number; status: VoiceCallStatus }): void {
  const entries = payload.entries
    .filter((entry) => entry.kind !== "text" || (entry.final !== false && entry.text.trim()))
    .map((entry) => (entry.kind === "text" ? { id: entry.id, role: entry.role, kind: entry.kind, text: entry.text } : entry));
  sendKeepalive("PUT", `${VOICE}/calls/${callId}`, { ...payload, entries });
}

export function fetchVoiceCalls(search?: string) {
  return apiGet<{ items: VoiceCallSummary[] }>(`${VOICE}/calls`, { params: search ? { search } : undefined });
}

export function fetchVoiceCall(id: string) {
  return apiGet<VoiceCallDetail>(`${VOICE}/calls/${id}`);
}

export async function deleteVoiceCall(id: string): Promise<void> {
  await apiClient.delete(`${VOICE}/calls/${id}`);
}

/** Intercambia la oferta WebRTC con OpenAI usando la llave temporal (la llave real nunca llega al navegador). */
export async function exchangeVoiceSdp(clientSecret: string, offerSdp: string): Promise<string> {
  let response: Response;
  try {
    response = await fetch(OPENAI_CALLS_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${clientSecret}`, "Content-Type": "application/sdp" },
      body: offerSdp,
      signal: AbortSignal.timeout(20_000),
    });
  } catch {
    throw new Error("Xoco tardó demasiado en contestar. Intenta de nuevo.");
  }
  if (!response.ok) throw new Error("OpenAI no aceptó la llamada. Intenta de nuevo.");
  return response.text();
}
