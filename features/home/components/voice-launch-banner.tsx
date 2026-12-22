"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, AudioLines } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { VoicePoweredOrb } from "@/components/ui/voice-powered-orb";

const VOICE_HREF = "/dashboard/ia-xoco/voz";

/**
 * Inicio (solo Super admin): anuncio de Voz en vivo. La esfera de Xoco
 * "respira" sola para invitar a probarla; el botón lleva a la llamada.
 * Sale siempre (no se puede cerrar).
 */
export function VoiceLaunchBanner() {
  const reduce = useReducedMotion() ?? false;
  const levelRef = useRef(0);

  // La esfera late suave, como si estuviera hablando.
  useEffect(() => {
    if (reduce) return;
    let raf = 0;
    const tick = (time: number) => {
      const wave = Math.sin(time / 420) * 0.5 + 0.5;
      const flutter = Math.sin(time / 130) * 0.5 + 0.5;
      levelRef.current = 0.15 + wave * 0.35 + flutter * 0.12;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduce]);

  return (
    <motion.section
      aria-label="Nuevo: Voz en vivo"
      initial={reduce ? false : { opacity: 0, y: 14, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="relative isolate overflow-hidden rounded-2xl bg-[#06060a] text-white shadow-xl ring-1 ring-white/[0.06]"
    >
      <span aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(45%_90%_at_12%_50%,rgba(110,80,255,0.22),transparent_70%),radial-gradient(60%_80%_at_100%_0%,rgba(40,140,220,0.14),transparent_70%)]" />
      <div className="flex flex-col items-center gap-4 p-5 text-center sm:p-6 md:flex-row md:gap-7 md:text-left">
        <div className="relative size-28 shrink-0 sm:size-32 md:size-36">
          <VoicePoweredOrb levelRef={levelRef} still={reduce} maxHoverIntensity={0.9} />
        </div>

        <div className="flex min-w-0 flex-1 flex-col items-center gap-2 md:items-start">
          <motion.span
            initial={reduce ? false : { opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15, duration: 0.3 }}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/85 ring-1 ring-white/15"
          >
            <AudioLines className="size-3.5" aria-hidden="true" />
            Nuevo en Xoco IA
          </motion.span>
          <h2 className="text-balance text-xl font-semibold tracking-tight sm:text-2xl">Ya puedes conversar con Xoco hablando</h2>
          <p className="max-w-xl text-sm leading-relaxed text-white/70">
            Pregúntale en voz alta por ventas, metas, inventario o lo que necesites de Odoo. Te responde al instante y te deja las tablas y notas escritas para copiar.
          </p>
        </div>

        <Link
          href={VOICE_HREF}
          className="group inline-flex h-12 w-full shrink-0 items-center justify-center gap-2 sm:w-auto rounded-full bg-white px-6 text-sm font-semibold text-[#06060a] shadow-[0_0_36px_rgba(140,110,255,0.35)] transition-transform hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#06060a] active:scale-[0.98]"
        >
          Hablar con Xoco
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      </div>
    </motion.section>
  );
}
