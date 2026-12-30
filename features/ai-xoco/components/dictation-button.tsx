"use client";

import { Check, Loader2, Mic, X } from "lucide-react";
import { useDictation } from "../hooks/use-dictation";

function clock(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

interface DictationButtonProps {
  /** Texto dictado, para agregarlo al campo de mensaje. */
  onText: (text: string) => void;
  onError: (message: string | null) => void;
  disabled?: boolean;
  size?: "sm" | "md";
}

/**
 * Micrófono del campo de mensaje (como en ChatGPT o Gemini): graba, y con ✓
 * lo pasa a texto en el campo para revisarlo antes de enviar. X lo descarta.
 */
export function DictationButton({ onText, onError, disabled, size = "md" }: DictationButtonProps) {
  const { supported, status, seconds, start, finish, cancel } = useDictation({ onText, onError });
  const box = size === "sm" ? "h-8 w-8" : "h-9 w-9";
  if (!supported) return null;

  if (status === "recording") {
    return (
      <div className="flex shrink-0 items-center gap-1" role="group" aria-label="Dictando">
        <span className="flex items-center gap-1.5 px-1.5 text-xs tabular-nums text-muted-foreground" aria-live="polite">
          <span className="size-2 animate-pulse rounded-full bg-destructive motion-reduce:animate-none" aria-hidden="true" />
          {clock(seconds)}
        </span>
        <button
          type="button"
          onClick={cancel}
          aria-label="Descartar dictado"
          title="Descartar"
          className={`flex ${box} items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-black/5 hover:text-foreground dark:hover:bg-white/5`}
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={finish}
          aria-label="Listo, pasar a texto"
          title="Pasar a texto"
          className={`flex ${box} items-center justify-center rounded-full bg-foreground text-background`}
        >
          <Check className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    );
  }

  if (status === "transcribing") {
    return (
      <span className={`flex ${box} shrink-0 items-center justify-center text-muted-foreground`} role="status" aria-label="Pasando a texto">
        <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={() => void start()}
      disabled={disabled}
      aria-label="Dictar mensaje"
      title="Dictar"
      className={`flex ${box} shrink-0 items-center justify-center rounded-full text-foreground/80 transition-colors hover:bg-black/5 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40 dark:hover:bg-white/5`}
    >
      <Mic className="h-[18px] w-[18px]" aria-hidden="true" />
    </button>
  );
}
