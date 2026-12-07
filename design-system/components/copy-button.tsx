"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CopyButtonProps {
  /** Texto a copiar; una función si se arma al momento de copiar (ej. el informe completo). */
  value: string | (() => string);
  label?: string;
  variant?: "default" | "outline" | "ghost" | "secondary";
  size?: "sm" | "default" | "icon";
  className?: string;
}

/**
 * Copia texto al portapapeles y muestra "Copiado" un par de segundos. Lo usan
 * Xoco IA (preguntas, respuestas y tablas) y el informe semanal.
 */
export function CopyButton({ value, label = "Copiar", variant = "outline", size = "sm", className }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(typeof value === "function" ? value() : value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <Button type="button" variant={variant} size={size} onClick={handleCopy} className={className} aria-label={copied ? "Copiado" : label}>
      {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
      {size !== "icon" && (copied ? "Copiado" : label)}
    </Button>
  );
}
