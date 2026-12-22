"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { MessagesSquare, StickyNote } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { CopyButton } from "@/design-system/components/copy-button";
import { cn } from "@/lib/utils";
import { entriesToPlainText } from "../hooks/use-voice-call";
import type { AiNote, VoiceEntry } from "../types/ai-voice.types";
import { ChatChart } from "./chat-chart";
import { ChatTable } from "./chat-table";
import { RichText } from "./rich-text";
import { XocoAgent } from "./xoco-agent";

function NoteCard({ note }: { note: AiNote }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
      <div className="flex items-center gap-2 border-b border-border bg-muted/40 px-4 py-2.5">
        <StickyNote className="size-4 text-amber-600 dark:text-amber-300" aria-hidden="true" />
        <p className="min-w-0 flex-1 truncate text-sm font-semibold text-foreground">{note.titulo}</p>
        <CopyButton value={`${note.titulo}\n\n${note.contenido}`} label="Copiar" variant="ghost" size="sm" className="h-7 shrink-0 px-2 text-xs font-normal text-muted-foreground" />
      </div>
      <div className="px-4 py-3 text-sm leading-relaxed text-foreground">
        <RichText text={note.contenido} />
      </div>
    </div>
  );
}

function XocoRow({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-start gap-2.5">
      <span className="mt-0.5 shrink-0 overflow-hidden rounded-full bg-[#120c09] ring-1 ring-black/10">
        <XocoAgent size={30} sparkles={false} />
      </span>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

function EntryView({ entry }: { entry: VoiceEntry }) {
  if (entry.kind === "text" && entry.role === "user") {
    return (
      <div className="flex justify-end">
        <p className="max-w-[85%] rounded-2xl rounded-br-md bg-primary px-3.5 py-2 text-sm leading-relaxed text-primary-foreground">
          {entry.text || <span className="opacity-70">…</span>}
        </p>
      </div>
    );
  }
  if (entry.kind === "text") {
    return (
      <XocoRow>
        <div className="group flex items-end gap-1">
          <p className="max-w-[90%] rounded-2xl rounded-tl-md bg-muted px-3.5 py-2 text-sm leading-relaxed text-foreground">{entry.text || <span className="opacity-70">…</span>}</p>
          {entry.final !== false && entry.text && (
            <CopyButton value={entry.text} label="Copiar" variant="ghost" size="sm" className="h-7 shrink-0 px-2 text-xs font-normal text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100" />
          )}
        </div>
      </XocoRow>
    );
  }
  return (
    <XocoRow>
      {entry.kind === "table" && <ChatTable table={entry.table} />}
      {entry.kind === "chart" && <ChatChart chart={entry.chart} />}
      {entry.kind === "note" && <NoteCard note={entry.note} />}
    </XocoRow>
  );
}

interface VoiceFeedProps {
  entries: VoiceEntry[];
  title: string;
  subtitle?: string;
  /** Mientras la llamada está en curso, baja sola al último mensaje. */
  live: boolean;
  emptyText: string;
  actions?: ReactNode;
}

/** Conversación de la llamada como chat: lo dicho y las tarjetas (tabla, gráfica, nota) que Xoco dejó para copiar. */
export function VoiceFeed({ entries, title, subtitle, live, emptyText, actions }: VoiceFeedProps) {
  const reduce = useReducedMotion();
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const list = listRef.current;
    if (live && list) list.scrollTo({ top: list.scrollHeight, behavior: reduce ? "auto" : "smooth" });
  }, [entries, live, reduce]);

  const hasContent = entries.some((entry) => entry.kind !== "text" || entry.text.trim());

  return (
    <section aria-label="Conversación" data-tour="voice-feed" className="flex min-h-[420px] flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-xs xl:min-h-[640px]">
      <header className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-border px-4 py-3.5 sm:px-5">
        <span className="flex size-9 items-center justify-center rounded-xl bg-muted text-muted-foreground">
          <MessagesSquare className="size-4" aria-hidden="true" />
        </span>
        <div className="min-w-[9rem] flex-1">
          <h2 className="truncate text-sm font-semibold text-foreground">{title}</h2>
          {subtitle && <p className="truncate text-xs text-muted-foreground">{subtitle}</p>}
        </div>
        {actions}
        {hasContent && <CopyButton value={() => entriesToPlainText(entries)} label="Copiar todo" variant="outline" size="sm" className="h-8 shrink-0 text-xs" />}
      </header>
      {hasContent ? (
        <div ref={listRef} className="flex max-h-[65vh] flex-1 flex-col gap-4 overflow-y-auto px-4 py-5 sm:px-5 xl:max-h-[640px]" aria-live={live ? "polite" : undefined}>
          <AnimatePresence initial={false}>
            {entries.map((entry) => (
              <motion.div
                key={entry.id}
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
                className={cn(entry.kind === "text" && !entry.text.trim() && entry.final !== false && "hidden")}
              >
                <EntryView entry={entry} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <div className="m-auto flex max-w-xs flex-col items-center gap-3 px-6 py-10 text-center">
          <span className="overflow-hidden rounded-full bg-[#120c09] ring-1 ring-black/10">
            <XocoAgent size={56} sparkles={false} />
          </span>
          <p className="text-sm text-muted-foreground">{emptyText}</p>
        </div>
      )}
    </section>
  );
}
