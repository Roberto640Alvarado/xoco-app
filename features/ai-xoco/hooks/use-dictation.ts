"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { transcribeDictation } from "../api/ai-voice.api";

export type DictationStatus = "idle" | "recording" | "transcribing";

/** Unos 10 minutos: lo que acepta la API (≈20 MB de audio). */
const MAX_SECONDS = 600;
const MIME_TYPES = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus", "audio/ogg"];

function pickMimeType(): string | undefined {
  if (typeof MediaRecorder === "undefined") return undefined;
  return MIME_TYPES.find((type) => MediaRecorder.isTypeSupported(type));
}

function toBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

function errorMessage(error: unknown): string {
  if (error instanceof DOMException && (error.name === "NotAllowedError" || error.name === "SecurityError")) return "Permite el micrófono en el navegador para dictar.";
  if (error instanceof DOMException && error.name === "NotFoundError") return "No se encontró un micrófono.";
  // Los errores de la API llegan como { message } ya en español.
  if (error && typeof error === "object" && !(error instanceof DOMException) && "message" in error && typeof error.message === "string" && error.message) return error.message;
  return "No se pudo dictar. Intenta de nuevo.";
}

/**
 * Dictado del campo de mensaje: graba con el micrófono y la API lo pasa a texto
 * (OpenAI, en español). El texto vuelve al campo para revisarlo antes de enviar.
 */
export function useDictation({ onText, onError }: { onText: (text: string) => void; onError: (message: string | null) => void }) {
  const [status, setStatus] = useState<DictationStatus>("idle");
  const [seconds, setSeconds] = useState(0);
  const [supported] = useState(() => typeof window !== "undefined" && Boolean(navigator.mediaDevices?.getUserMedia) && Boolean(pickMimeType()));
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const cancelledRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const onTextRef = useRef(onText);
  const onErrorRef = useRef(onError);
  useEffect(() => {
    onTextRef.current = onText;
    onErrorRef.current = onError;
  }, [onText, onError]);

  const release = useCallback(() => {
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    timerRef.current = null;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    recorderRef.current = null;
  }, []);

  const finish = useCallback(() => {
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== "inactive") recorder.stop();
  }, []);

  const cancel = useCallback(() => {
    cancelledRef.current = true;
    finish();
  }, [finish]);

  const start = useCallback(async () => {
    if (status !== "idle") return;
    onErrorRef.current(null);
    const mimeType = pickMimeType();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      streamRef.current = stream;
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      recorderRef.current = recorder;
      chunksRef.current = [];
      cancelledRef.current = false;
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
        const type = (recorder.mimeType || mimeType || "audio/webm").split(";")[0];
        const blob = new Blob(chunksRef.current, { type });
        release();
        if (cancelledRef.current || blob.size === 0) {
          setStatus("idle");
          return;
        }
        setStatus("transcribing");
        void toBase64(blob)
          .then((audio) => transcribeDictation(audio, type))
          .then(({ text }) => {
            if (text) onTextRef.current(text);
            else onErrorRef.current("No se escuchó nada. Intenta de nuevo, más cerca del micrófono.");
          })
          .catch((error: unknown) => onErrorRef.current(errorMessage(error)))
          .finally(() => setStatus("idle"));
      };
      recorder.start(1000);
      setSeconds(0);
      setStatus("recording");
      const startedAt = Date.now();
      timerRef.current = window.setInterval(() => {
        const elapsed = Math.floor((Date.now() - startedAt) / 1000);
        setSeconds(elapsed);
        if (elapsed >= MAX_SECONDS) finish();
      }, 250);
    } catch (error) {
      release();
      setStatus("idle");
      onErrorRef.current(errorMessage(error));
    }
  }, [finish, release, status]);

  // Al salir de la pantalla se suelta el micrófono sin transcribir.
  useEffect(
    () => () => {
      cancelledRef.current = true;
      const recorder = recorderRef.current;
      if (recorder && recorder.state !== "inactive") recorder.stop();
      streamRef.current?.getTracks().forEach((track) => track.stop());
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
    },
    [],
  );

  return { supported, status, seconds, start, finish, cancel };
}
