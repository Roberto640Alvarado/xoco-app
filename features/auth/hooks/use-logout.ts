"use client";

import { useAuthStore } from "@/store/auth-store";

export function useLogout() {
  const clear = useAuthStore((state) => state.clear);

  return async function logout() {
    await fetch("/api/auth/session", { method: "DELETE" }).catch(() => {});
    // Recarga completa hacia /login: borra de golpe el store, la caché de
    // React Query y la pantalla actual. Si se limpiara el store antes de
    // salir, el panel se volvía a pintar sin usuario y mostraba un instante
    // "Esta sección no está disponible para tu rol". clear() solo corre si
    // la navegación no llegara a ocurrir.
    window.location.replace("/login");
    setTimeout(clear, 1500);
  };
}
