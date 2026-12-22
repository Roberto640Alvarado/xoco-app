"use client";

import { useReducedMotion } from "framer-motion";
import { Mic, MicOff, Phone, PhoneOff } from "lucide-react";
import { forwardRef, useImperativeHandle, useRef } from "react";
import { VoicePoweredOrb } from "@/components/ui/voice-powered-orb";
import { cn } from "@/lib/utils";
import type { VoiceEndReason, VoiceStatus } from "../types/ai-voice.types";
import { XocoAgent } from "./xoco-agent";

const STATUS_LABEL: Record<VoiceStatus, string> = {
  idle: "Xoco está listo",
  connecting: "Conectando",
  listening: "Te escucho",
  thinking: "Pensando",
  speaking: "Xoco está hablando",
  ended: "Llamada terminada",
  error: "No se pudo completar la llamada",
};

const END_MESSAGE: Record<Exclude<VoiceEndReason, "error">, string> = {
  user: "Quedó guardada en Tus llamadas.",
  time: "Llegó al tiempo máximo y se cortó sola. Quedó guardada en Tus llamadas.",
  idle: "Se cortó por silencio para no gastar de más. Quedó guardada en Tus llamadas.",
};

/**
 * Color de la esfera por estado (giro de color sobre violeta y cian):
 * escuchando y en espera, el original; pensando, magenta y azul; hablando,
 * cobre y dorado.
 */
const ORB_HUE: Record<VoiceStatus, number> = {
  idle: 0,
  connecting: 330,
  listening: 0,
  thinking: 330,
  speaking: 260,
  ended: 0,
  error: 0,
};

function clock(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

/** Las últimas palabras de un texto (los subtítulos muestran solo lo más reciente). */
function tail(text: string, max = 150): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(clean.length - max);
  return `…${cut.slice(cut.indexOf(" ") + 1)}`;
}

export interface VoiceStageHandle {
  /** Nivel de audio 0–1 para la esfera (se lee en cada cuadro, sin re-renderizar). */
  setLevel: (level: number) => void;
}

interface VoiceStageProps {
  status: VoiceStatus;
  active: boolean;
  muted: boolean;
  elapsed: number;
  maxMinutes: number;
  idleSeconds: number;
  activeTool: string | null;
  error: string | null;
  endReason: VoiceEndReason | null;
  /** Lo que Xoco está diciendo (subtítulos). */
  caption: string;
  /** Lo último que dijiste. */
  userCaption: string;
  onStart: () => void;
  onEnd: () => void;
  onToggleMute: () => void;
}

/**
 * Escenario de la llamada: la esfera de Xoco (WebGL) al centro, que gira y
 * se deforma con la voz (la tuya al escuchar, la suya al hablar) y cambia
 * de color por estado; subtítulos en vivo y los botones de la llamada.
 */
export const VoiceStage = forwardRef<VoiceStageHandle, VoiceStageProps>(function VoiceStage(props, ref) {
  const { status, active, muted, elapsed, maxMinutes, idleSeconds, activeTool, error, endReason, caption, userCaption } = props;
  const reduce = useReducedMotion() ?? false;
  const levelRef = useRef(0);

  useImperativeHandle(ref, () => ({
    setLevel(level: number) {
      levelRef.current = level;
    },
  }), []);

  const remaining = Math.max(0, maxMinutes * 60 - elapsed);
  const label = status === "thinking" && activeTool ? `${activeTool.charAt(0).toUpperCase()}${activeTool.slice(1)}` : STATUS_LABEL[status];
  const subtitle = status === "speaking" && caption ? tail(caption) : status === "listening" && userCaption ? tail(userCaption) : "";
  const working = status === "connecting" || status === "thinking";

  return (
    <section aria-label="Llamada con Xoco" data-tour="voice-stage" className="relative isolate flex min-h-[540px] flex-col overflow-hidden rounded-3xl bg-[#06060a] sm:min-h-[640px] text-white shadow-2xl ring-1 ring-white/[0.06]">
      {/* Fondo: viñeta y un brillo muy suave detrás de la esfera. */}
      <span aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(55%_45%_at_50%_42%,rgba(110,80,255,0.16),transparent_70%),radial-gradient(120%_80%_at_50%_120%,rgba(40,120,200,0.12),transparent_60%)]" />
      <span aria-hidden="true" className="absolute inset-x-10 top-0 -z-10 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

      <header className="flex items-center gap-3 px-4 pt-4 sm:px-6 sm:pt-5">
        <span className="overflow-hidden rounded-full bg-white/5 ring-1 ring-white/10">
          <XocoAgent size={36} sparkles={false} mood={status === "speaking" ? "talking" : working ? "thinking" : "idle"} />
        </span>
        <div className="min-w-0 flex-1 leading-tight">
          <p className="text-sm font-semibold">Xoco</p>
          <p className="text-xs text-white/55">Agente de IA de Xocolatísimo</p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full bg-white/[0.06] px-3 py-1 text-xs font-medium tabular-nums text-white/80 ring-1 ring-white/10 backdrop-blur">
          <span className={cn("size-1.5 rounded-full", active ? "bg-red-400" : "bg-emerald-400", active && !reduce && "animate-pulse")} aria-hidden="true" />
          {active ? (status === "connecting" ? "Conectando" : `En vivo · ${clock(elapsed)}`) : "Disponible"}
        </span>
      </header>

      <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4 pb-2 sm:px-6">
        <div className={cn("relative aspect-square w-full max-w-[340px] transition-opacity duration-700", !active && status !== "idle" && "opacity-70")}>
          <VoicePoweredOrb levelRef={levelRef} hue={ORB_HUE[status]} still={reduce} maxHoverIntensity={status === "speaking" ? 1 : 0.8} />
        </div>

        <div className="flex min-h-[124px] w-full max-w-lg flex-col items-center gap-3 text-center" aria-live="polite">
          <p className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-white/50">
            {label}
            {working && !reduce && (
              <span className="inline-flex gap-0.5" aria-hidden="true">
                {[0, 1, 2].map((dot) => (
                  <span key={dot} className="size-1 animate-bounce rounded-full bg-white/60" style={{ animationDelay: `${dot * 120}ms` }} />
                ))}
              </span>
            )}
          </p>
          {subtitle ? (
            <p className={cn("text-xl font-medium leading-snug tracking-tight sm:text-2xl", status === "speaking" ? "text-white" : "text-white/60")}>{subtitle}</p>
          ) : status === "error" ? (
            <p className="text-base text-red-200">{error}</p>
          ) : status === "ended" && endReason && endReason !== "error" ? (
            <p className="text-base text-white/70">{END_MESSAGE[endReason]}</p>
          ) : active ? (
            <p className="text-base text-white/55">
              {muted ? "Tu micrófono está apagado" : status === "connecting" ? "Preparando la llamada" : `Quedan ${clock(remaining)} · se corta tras ${idleSeconds} s de silencio`}
            </p>
          ) : (
            <p className="text-xl font-medium leading-snug tracking-tight text-white/90 sm:text-2xl">Hola, soy Xoco. ¿De qué quieres que hablemos hoy?</p>
          )}
        </div>
      </div>

      <footer className="flex flex-wrap items-center justify-center gap-3 px-4 pb-6 pt-2 sm:gap-4 sm:px-6 sm:pb-8">
        {active ? (
          <>
            <button
              type="button"
              onClick={props.onToggleMute}
              disabled={status === "connecting"}
              aria-pressed={muted}
              aria-label={muted ? "Encender micrófono" : "Apagar micrófono"}
              className={cn(
                "flex size-14 items-center justify-center rounded-full ring-1 backdrop-blur transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:opacity-40",
                muted ? "bg-white text-[#06060a] ring-white" : "bg-white/[0.08] text-white ring-white/15 hover:bg-white/15",
              )}
            >
              {muted ? <MicOff className="size-5" aria-hidden="true" /> : <Mic className="size-5" aria-hidden="true" />}
            </button>
            <button
              type="button"
              onClick={props.onEnd}
              className="flex h-14 items-center gap-2 rounded-full bg-red-500 px-6 text-sm font-semibold text-white shadow-lg shadow-red-950/50 transition-colors hover:bg-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <PhoneOff className="size-5" aria-hidden="true" />
              Terminar
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={props.onStart}
            className="flex h-14 items-center gap-2.5 rounded-full bg-white px-7 text-base font-semibold text-[#06060a] shadow-[0_0_40px_rgba(140,110,255,0.35)] transition-transform hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#06060a] active:scale-[0.98]"
          >
            <Phone className="size-5" aria-hidden="true" />
            {status === "ended" || status === "error" ? "Llamar de nuevo" : "Hablar con Xoco"}
          </button>
        )}
      </footer>
    </section>
  );
});
