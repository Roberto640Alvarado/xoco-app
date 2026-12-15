"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Bell, BellOff, CheckCheck, CheckCircle2, ChevronRight, ClipboardCheck, FileText, Inbox, ListChecks, Package, PackagePlus, RefreshCw, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { SegmentedControl } from "@/design-system/components/segmented-control";
import { cn } from "@/lib/utils";
import { useMarkAllNotificationsRead, useMarkNotificationsRead, useNotifications } from "../hooks/use-notifications";
import type { AppNotification, NotificationKind, NotificationTone } from "../types/notifications.types";

type Filter = "todas" | "no-leidas";

/** De qué se trata cada notificación: ícono y etiqueta (el ícono dice el tipo: inventario, solicitud o informe). */
const KIND: Record<NotificationKind, { label: string; icon: LucideIcon }> = {
  report: { label: "Informe semanal", icon: FileText },
  request: { label: "Solicitud de stock", icon: PackagePlus },
  movement: { label: "Inventario", icon: Package },
  checklist: { label: "Checklist cumplido", icon: ListChecks },
  chequeo: { label: "Lista de chequeo", icon: ClipboardCheck },
};

/** Tinte del ícono según lo que pide: atender (ámbar), listo (verde), rechazado (rojo) o dato (azul). */
const TONE: Record<NotificationTone, string> = {
  warning: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  info: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
  success: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  danger: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
};

/** "registró centrika@xocolatisimo.com.sv" → "registró centrika": el correo completo solo estorba. */
function shortenEmails(text: string): string {
  return text.replace(/([\w.+-]+)@[\w-]+(?:\.[\w-]+)+/g, "$1");
}

const STORE_DATE = new Intl.DateTimeFormat("en-CA", { timeZone: "America/El_Salvador" });
const SHORT = new Intl.DateTimeFormat("es-SV", { timeZone: "America/El_Salvador", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
const DAY_MS = 24 * 60 * 60 * 1000;

function relative(iso: string, now: number): string {
  const minutes = Math.round((now - Date.parse(iso)) / 60_000);
  if (minutes < 1) return "Ahora";
  if (minutes < 60) return `Hace ${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `Hace ${hours} h`;
  return SHORT.format(new Date(iso));
}

/** Hoy, Ayer, Esta semana o Antes (día de la tienda). */
function groupLabel(iso: string, now: number): string {
  const day = STORE_DATE.format(new Date(iso));
  if (day === STORE_DATE.format(new Date(now))) return "Hoy";
  if (day === STORE_DATE.format(new Date(now - DAY_MS))) return "Ayer";
  if (now - Date.parse(iso) < 7 * DAY_MS) return "Esta semana";
  return "Antes";
}

function NotificationRow({ item, now, index, onOpen }: { item: AppNotification; now: number; index: number; onOpen: () => void }) {
  const reduce = useReducedMotion();
  const kind = KIND[item.kind];
  return (
    <motion.li layout={!reduce} initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(index, 8) * 0.03 }} className="border-b border-border/60 last:border-b-0">
      <button
        type="button"
        onClick={onOpen}
        className={cn(
          // Sin tarjeta: filas a lo ancho. Las ya abiertas quedan en gris leve; las nuevas, sobre blanco y en negrita.
          "group flex w-full items-start gap-3 px-4 py-3.5 text-left sm:px-5 transition-colors focus-visible:bg-muted focus-visible:outline-none",
          item.read ? "bg-muted/45 hover:bg-muted/70" : "bg-background hover:bg-muted/40",
        )}
      >
        <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-xl", item.read ? "bg-muted text-muted-foreground" : TONE[item.tone])}>
          <kind.icon className="size-[18px]" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline justify-between gap-3">
            <span className={cn("text-sm leading-snug", item.read ? "font-normal text-muted-foreground" : "font-semibold text-foreground")}>{item.title}</span>
            <span className="hidden shrink-0 text-xs text-muted-foreground/80 tabular-nums sm:inline">{relative(item.at, now)}</span>
          </span>
          <span className="mt-0.5 block text-[13px] leading-relaxed text-muted-foreground">
            <span className="sm:hidden">{relative(item.at, now)} · </span>
            {kind.label} · {shortenEmails(item.description)}
          </span>
        </span>
        <ChevronRight className="mt-2.5 hidden size-4 shrink-0 sm:block text-muted-foreground/0 transition-all group-hover:translate-x-0.5 group-hover:text-muted-foreground/60" aria-hidden="true" />
        {!item.read && <span className="sr-only">Sin leer</span>}
      </button>
    </motion.li>
  );
}

/**
 * Campana de notificaciones (arriba a la derecha): el globo cuenta las que no
 * se han leído. Al tocarla abre un panel con "Todas" o "No leídas",
 * agrupadas por día, en filas limpias (sin tarjetas): el ícono dice de qué es
 * (inventario, solicitud, informe), las nuevas van en negrita sobre blanco y
 * las ya abiertas en gris leve. Al tocar una se marca como leída y lleva a su
 * pantalla. "Marcar leídas" limpia el globo.
 */
export function NotificationsBell() {
  const router = useRouter();
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<Filter>("todas");
  const { data, isLoading, isFetching, refetch } = useNotifications();
  const markRead = useMarkNotificationsRead();
  const markAll = useMarkAllNotificationsRead();
  const [now, setNow] = useState(() => Date.now());
  const items = useMemo(() => data?.items ?? [], [data]);
  const unread = data?.unread ?? items.filter((item) => !item.read).length;

  const visible = useMemo(() => (filter === "no-leidas" ? items.filter((item) => !item.read) : items), [items, filter]);
  const groups = useMemo(() => {
    const order = ["Hoy", "Ayer", "Esta semana", "Antes"];
    return order.map((label) => ({ label, items: visible.filter((item) => groupLabel(item.at, now) === label) })).filter((group) => group.items.length > 0);
  }, [visible, now]);

  function openPanel(next: boolean) {
    if (next) {
      setNow(Date.now());
      // Si hay sin leer, se abre directo en esas.
      setFilter(unread > 0 ? "no-leidas" : "todas");
    }
    setOpen(next);
  }

  function go(item: AppNotification) {
    if (!item.read) markRead.mutate([item.id]);
    setOpen(false);
    router.push(item.href);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => openPanel(true)}
        aria-label={unread > 0 ? `Notificaciones: ${unread} sin leer` : "Notificaciones"}
        className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-border/70 text-foreground/80 transition-colors hover:bg-muted hover:text-foreground"
      >
        <motion.span
          animate={unread > 0 && !reduce ? { rotate: [0, -14, 12, -8, 6, 0] } : undefined}
          transition={{ duration: 0.9, repeat: Infinity, repeatDelay: 6 }}
          className="inline-flex"
        >
          <Bell className="h-[18px] w-[18px]" aria-hidden="true" />
        </motion.span>
        <AnimatePresence>
          {unread > 0 && (
            <motion.span
              key={unread}
              initial={reduce ? false : { scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              className="absolute -right-1 -top-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1.5 text-[11px] font-bold leading-none text-white ring-2 ring-background"
            >
              {unread > 99 ? "99+" : unread}
            </motion.span>
          )}
        </AnimatePresence>
      </button>

      <Sheet open={open} onOpenChange={openPanel}>
        <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
          <header className="flex flex-col gap-4 border-b border-border px-5 pb-4 pt-5">
            <div className="flex items-start justify-between gap-3 pr-8">
              <div>
                <SheetTitle className="text-lg font-semibold leading-tight tracking-tight">Notificaciones</SheetTitle>
                <SheetDescription className="text-sm text-muted-foreground">{unread > 0 ? `${unread} sin leer` : "Estás al día"}</SheetDescription>
              </div>
              <button
                type="button"
                onClick={() => void refetch()}
                aria-label="Actualizar notificaciones"
                className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <RefreshCw className={cn("h-4 w-4", isFetching && "animate-spin")} aria-hidden="true" />
              </button>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <SegmentedControl<Filter>
                ariaLabel="Mostrar"
                value={filter}
                onChange={setFilter}
                options={[
                  { value: "todas", label: `Todas${items.length ? ` · ${items.length}` : ""}`, icon: <Inbox className="h-3.5 w-3.5" aria-hidden="true" /> },
                  { value: "no-leidas", label: `No leídas${unread ? ` · ${unread}` : ""}` },
                ]}
              />
              {unread > 0 && (
                <Button type="button" variant="ghost" size="sm" onClick={() => markAll.mutate()} disabled={markAll.isPending} className="text-muted-foreground hover:text-foreground">
                  <CheckCheck className="size-4" aria-hidden="true" />
                  Marcar leídas
                </Button>
              )}
            </div>
          </header>

          <div className="min-h-0 flex-1 overflow-y-auto pb-4">
            {isLoading ? (
              <div className="flex flex-col gap-1 pt-2" aria-busy="true">
                {[0, 1, 2, 3].map((index) => (
                  <div key={index} className="flex gap-3 px-4 py-3">
                    <div className="size-9 animate-pulse rounded-xl bg-muted" />
                    <div className="flex-1 space-y-2 pt-1">
                      <div className="h-2.5 w-1/3 animate-pulse rounded bg-muted" />
                      <div className="h-3.5 w-3/4 animate-pulse rounded bg-muted" />
                      <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
                    </div>
                  </div>
                ))}
              </div>
            ) : groups.length === 0 ? (
              <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
                <motion.span
                  initial={reduce ? false : { scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className={cn("flex h-16 w-16 items-center justify-center rounded-full", filter === "no-leidas" ? "bg-emerald-500/12 text-emerald-600 dark:text-emerald-300" : "bg-muted text-muted-foreground")}
                >
                  {filter === "no-leidas" ? <CheckCircle2 className="h-8 w-8" aria-hidden="true" /> : <BellOff className="h-8 w-8" aria-hidden="true" />}
                </motion.span>
                <p className="text-base font-semibold text-foreground">{filter === "no-leidas" ? "¡Todo leído!" : "Sin notificaciones"}</p>
                <p className="text-sm text-muted-foreground">{filter === "no-leidas" ? "No tienes nada nuevo por ahora." : "Aquí te avisaremos cuando algo necesite tu atención."}</p>
                {filter === "no-leidas" && items.length > 0 && (
                  <Button type="button" variant="outline" size="sm" onClick={() => setFilter("todas")}>
                    Ver todas
                  </Button>
                )}
              </div>
            ) : (
              groups.map((group) => (
                <section key={group.label} aria-label={group.label}>
                  <p className="px-4 pb-2 pt-4 text-xs font-medium text-muted-foreground sm:px-5">{group.label}</p>
                  <ul className="flex flex-col border-y border-border/60">
                    {group.items.map((item, index) => (
                      <NotificationRow key={item.id} item={item} now={now} index={index} onOpen={() => go(item)} />
                    ))}
                  </ul>
                </section>
              ))
            )}
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
