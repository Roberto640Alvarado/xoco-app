"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Snowflake } from "lucide-react";

// Temporada navideña en El Salvador: del 1 de diciembre al 6 de enero (Día de Reyes).
const STORE_DATE = new Intl.DateTimeFormat("en-CA", { timeZone: "America/El_Salvador", month: "2-digit", day: "2-digit" });

function isHolidaySeason(date: Date): boolean {
  const [month, day] = STORE_DATE.format(date).split("-").map(Number);
  return month === 12 || (month === 1 && day <= 6);
}

/** Si hoy es temporada navideña (se calcula una vez al montar). */
export function useHolidaySeason(): boolean {
  const [season] = useState(() => isHolidaySeason(new Date()));
  return season;
}

// Copos fijos (posición, tamaño, ritmo): siempre iguales, sin azar en cada render.
const FLAKES = [
  { left: 4, size: 3, delay: 0, duration: 9, drift: 10 },
  { left: 11, size: 2, delay: 3.2, duration: 11, drift: -8 },
  { left: 19, size: 4, delay: 1.4, duration: 10, drift: 12 },
  { left: 27, size: 2, delay: 5.1, duration: 12, drift: -6 },
  { left: 35, size: 3, delay: 2.3, duration: 9.5, drift: 8 },
  { left: 43, size: 2, delay: 6.4, duration: 11.5, drift: -10 },
  { left: 51, size: 3, delay: 0.8, duration: 10.5, drift: 6 },
  { left: 58, size: 2, delay: 4.2, duration: 12.5, drift: -12 },
  { left: 66, size: 4, delay: 2.9, duration: 9, drift: 10 },
  { left: 73, size: 2, delay: 7.1, duration: 11, drift: -6 },
  { left: 80, size: 3, delay: 1.9, duration: 10, drift: 8 },
  { left: 87, size: 2, delay: 5.7, duration: 12, drift: -8 },
  { left: 94, size: 3, delay: 3.8, duration: 9.5, drift: 6 },
];

/**
 * Nieve muy leve que cae detrás del contenido del saludo (solo decoración,
 * sin clics). Con "reducir movimiento" del sistema quedan unos copos quietos.
 */
export function HolidaySnow() {
  const reduce = useReducedMotion();
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {FLAKES.map((flake, index) =>
        reduce ? (
          index % 3 === 0 && (
            <span
              key={index}
              className="absolute rounded-full bg-[#fff8f0]/40"
              style={{ left: `${flake.left}%`, top: `${15 + ((index * 23) % 70)}%`, width: flake.size, height: flake.size }}
            />
          )
        ) : (
          <motion.span
            key={index}
            className="absolute -top-2 rounded-full bg-[#fff8f0]"
            style={{ left: `${flake.left}%`, width: flake.size, height: flake.size }}
            initial={{ y: -8, x: 0, opacity: 0 }}
            // Cuatro puntos con los mismos tiempos: cae a ritmo parejo y aparece/desaparece suave.
            animate={{ y: [-8, 29, 190, 240], x: [0, flake.drift * 0.15, flake.drift * 0.8, flake.drift], opacity: [0, 0.55, 0.55, 0] }}
            transition={{ duration: flake.duration, delay: flake.delay, repeat: Infinity, ease: "linear", times: [0, 0.15, 0.8, 1] }}
          />
        ),
      )}
    </div>
  );
}

/** Pastilla discreta "Felices fiestas" para el saludo. */
export function HolidayBadge() {
  return (
    <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-[#e6c77c]/15 px-2 py-0.5 align-middle text-[11px] font-medium text-[#e6c77c]">
      <Snowflake className="h-3 w-3" aria-hidden="true" />
      Felices fiestas
    </span>
  );
}
