"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Bell, BellOff, CheckCheck, CheckCircle2, ClipboardCheck, FileText, Inbox, ListChecks, Package, PackagePlus, RefreshCw, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { SegmentedControl } from "@/design-system/components/segmented-control";
import { cn } from "@/lib/utils";
import { useMarkAllNotificationsRead, useMarkNotificationsRead, useNotifications } from "../hooks/use-notifications";
import type { AppNotification, NotificationKind } from "../types/notifications.types";

type Filter = "todas" | "no-leidas";

/**
 * De qué se trata cada notificación: etiqueta, ícono y la miniatura de color
 * que va a la derecha (un degradado suave por tipo, para reconocerla de un
 * vistazo sin leer).
 */
const KIND: Record<NotificationKind, { label: string; icon: LucideIcon; art: string }> = {
  report: {
    label: "Informe semanal",
    icon: FileText,
    art: "radial-gradient(120% 90% at 15% 20%, #f3d38a 0%, transparent 55%), radial-gradient(90% 80% at 85% 85%, #b9772f 0%, transparent 60%), linear-gradient(135deg, #e2a94f, #c98a3a)",
  },
  request: {
    label: "Solicitud de stock",
    icon: PackagePlus,
    art: "radial-gradient(110% 90% at 20% 15%, #f0a6d8 0%, transparent 55%), radial-gradient(90% 80% at 80% 90%, #8d8cf3 0%, transparent 60%), linear-gradient(135deg, #c86fcf, #9a7cf0)",
  },
  movement: {
    label: "Inventario",
    icon: Package,
    art: "radial-gradient(110% 90% at 20% 20%, #9fd2ff 0%, transparent 55%), radial-gradient(90% 80% at 85% 85%, #3d6fd6 0%, transparent 60%), linear-gradient(135deg, #5b9cf0, #3f72d8)",
  },
  checklist: {
    label: "Checklist cumplido",
    icon: ListChecks,
    art: "radial-gradient(110% 90% at 20% 20%, #d8e29a 0%, transparent 55%), radial-gradient(90% 80% at 85% 85%, #6f8a3a 0%, transparent 60%), linear-gradient(135deg, #a9b85a, #7f9a45)",
  },
  chequeo: {
    label: "Lista de chequeo",
    icon: ClipboardCheck,
    art: "radial-gradient(110% 90% at 20% 20%, #ffc3a3 0%, transparent 55%), radial-gradient(90% 80% at 85% 85%, #8a3a2a 0%, transparent 60%), linear-gradient(135deg, #e0805e, #a8503a)",
  },
};

/** "registró centrika@xocolatisimo.com.sv" → "registró centrika": el correo completo solo estorba. */
function shortenEmails(text: string): string {
  return text.replace(/([\w.+-]+)@[\w-]+(?:\.[\w-]+)+/g, "$1");
}

const SHORT = new Intl.DateTimeFormat("es-SV", { timeZone: "America/El_Salvador", day: "numeric", month: "short" });

/** "Ahora", "Hace 5 min", "Hace 3 h", "Ayer", "Hace 4 días" y, pasada una semana, la fecha. */
function relative(iso: string, now: number): string {
  const minutes = Math.round((now - Date.parse(iso)) / 60_000);
  if (minutes < 1) return "Ahora";
  if (minutes < 60) return `Hace ${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `Hace ${hours} h`;
  const days = Math.round(hours / 24);
  if (days === 1) return "Ayer";
  if (days < 7) return `Hace ${days} días`;
  return SHORT.format(new Date(iso));
}

/** Miniatura de la derecha: degradado del tipo con su nombre, como una portada. */
function KindArt({ kind, read }: { kind: NotificationKind; read: boolean }) {
  const meta = KIND[kind];
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative flex h-[72px] w-[104px] shrink-0 flex-col items-center justify-center gap-1 overflow-hidden rounded-xl text-white shadow-xs ring-1 ring-black/5 transition-[filter,transform] duration-300 group-hover:scale-[1.03]",
        read && "saturate-[0.55]",
      )}
      // Velo oscuro encima del degradado: el nombre en blanco se lee también sobre la parte clara.
      style={{ backgroundImage: `linear-gradient(rgba(0,0,0,0.2), rgba(0,0,0,0.2)), ${meta.art}` }}
    >
      <span className="absolute inset-0 bg-[linear-gradient(115deg,transparent_30%,rgba(255,255,255,0.18)_50%,transparent_70%)]" />
      <meta.icon className="relative size-4" />
      <span className="relative px-2 text-center text-[11px] font-semibold leading-tight tracking-tight">{meta.label}</span>
    </span>
  );
}

function NotificationRow({ item, now, index, onOpen }: { item: AppNotification; now: number; index: number; onOpen: () => void }) {
  const reduce = useReducedMotion();
  return (
    <motion.li layout={!reduce} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(index, 8) * 0.035, ease: "easeOut" }}>
      <button
        type="button"
        onClick={onOpen}
        className="group flex w-full items-start gap-4 rounded-2xl px-3 py-4 text-left transition-colors hover:bg-muted/50 focus-visible:bg-muted/60 focus-visible:outline-none sm:px-4"
      >
        <span className="flex min-w-0 flex-1 flex-col gap-2">
          <span className="flex items-start gap-2">
            {!item.read && <span className="mt-[7px] size-2 shrink-0 rounded-full bg-sky-500" aria-label="Sin leer" />}
            <span className={cn("text-[15px] font-semibold leading-snug tracking-tight", item.read ? "text-foreground/70" : "text-foreground")}>{item.title}</span>
          </span>
          {item.note && (
            <span className="rounded-lg bg-muted px-3 py-2 text-[13px] leading-snug text-foreground/80 line-clamp-3">“{item.note}”</span>
          )}
          <span className="text-xs leading-relaxed text-muted-foreground tabular-nums line-clamp-3">
            {shortenEmails(item.description)} · {relative(item.at, now)}
          </span>
        </span>
        <KindArt kind={item.kind} read={item.read} />
      </button>
    </motion.li>
  );
}

/**
 * Campana de notificaciones (arriba a la derecha): el globo cuenta las que no
 * se han leído. Al tocarla abre un drawer con "Todas" o "No leídas" en una
 * lista limpia, sin divisores: título en negrita (con punto azul si no se ha
 * leído), descripción en gris, cuándo pasó y, a la derecha, una miniatura de
 * color por tipo. Al tocar una se marca como leída y lleva a su pantalla.
 * "Marcar leídas" limpia el globo.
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
        <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-[30rem]">
          <header className="flex flex-col gap-4 px-5 pb-3 pt-6 sm:px-7">
            <div className="flex items-start justify-between gap-3 pr-8">
              <div>
                <SheetTitle className="text-2xl font-bold leading-tight tracking-tight">Notificaciones</SheetTitle>
                <SheetDescription className="text-sm text-muted-foreground">{unread > 0 ? `${unread} sin leer` : "Estás al día"}</SheetDescription>
              </div>
              <button
                type="button"
                onClick={() => void refetch()}
                aria-label="Actualizar notificaciones"
                className="flex size-10 items-center justify-center rounded-xl border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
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

          <div className="min-h-0 flex-1 overflow-y-auto pb-6">
            {isLoading ? (
              <div className="flex flex-col gap-1 px-5 pt-2 sm:px-7" aria-busy="true">
                {[0, 1, 2, 3].map((index) => (
                  <div key={index} className="flex gap-5 py-4">
                    <div className="flex-1 space-y-2.5 pt-1">
                      <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
                      <div className="h-3 w-full animate-pulse rounded bg-muted" />
                      <div className="h-3 w-4/5 animate-pulse rounded bg-muted" />
                      <div className="h-2.5 w-16 animate-pulse rounded bg-muted" />
                    </div>
                    <div className="h-[72px] w-[104px] animate-pulse rounded-xl bg-muted" />
                  </div>
                ))}
              </div>
            ) : visible.length === 0 ? (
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
              <ul className="flex flex-col gap-1 px-2 pt-2 sm:px-3">
                {visible.map((item, index) => (
                  <NotificationRow key={item.id} item={item} now={now} index={index} onOpen={() => go(item)} />
                ))}
              </ul>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
