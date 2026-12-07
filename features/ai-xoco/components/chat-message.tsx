"use client";

import { motion, useReducedMotion } from "framer-motion";
import { AlertTriangle, Check } from "lucide-react";
import type { AssistantBlock, ChatAttachment, ChatEntry, ReportableBlock } from "../types/ai-chat.types";
import { XocoAgent } from "./xoco-agent";
import { CopyButton } from "@/design-system/components/copy-button";
import { ThinkingIndicator } from "./thinking-indicator";
import { blocksToPlainText } from "../lib/copy-text";
import { TypingText } from "./typing-text";
import { SpeakButton } from "./speak-button";
import { ChatChart } from "./chat-chart";
import { ChatTable } from "./chat-table";
import { ChatFile } from "./chat-file";
import { MessageAttachments } from "./message-attachments";
import { ExportButtons } from "./export-buttons";
import { answerTables, answerTitle, exportBlocksToPdf, exportTablesToExcel } from "../lib/answer-export";
import { AddToReportButton } from "./add-to-report-button";

type AssistantEntry = Extract<ChatEntry, { role: "assistant" }>;

interface UserBubbleProps {
  text: string;
  attachments?: ChatAttachment[];
  conversationId?: string | null;
}

export function UserBubble({ text, attachments, conversationId = null }: UserBubbleProps) {
  return (
    <div className="group/user ml-auto flex max-w-[85%] flex-col items-end gap-1">
      {attachments?.length ? <MessageAttachments conversationId={conversationId} attachments={attachments} /> : null}
      {text && <div className="whitespace-pre-wrap rounded-3xl bg-muted px-4 py-2.5 text-sm text-foreground">{text}</div>}
      {text && <CopyButton
        value={text}
        size="icon"
        variant="ghost"
        label="Copiar pregunta"
        className="h-7 w-7 text-muted-foreground opacity-0 transition-opacity group-hover/user:opacity-100 focus-visible:opacity-100 max-md:opacity-100"
      />}
    </div>
  );
}

/** Texto, gráficas y tablas de una respuesta (lo que se puede llevar al informe). */
export function reportableBlocks(blocks: AssistantBlock[]): ReportableBlock[] {
  return blocks.flatMap((block): ReportableBlock[] => {
    if (block.kind === "text") return block.text.trim() ? [{ kind: "text", text: block.text }] : [];
    if (block.kind === "chart") return [{ kind: "chart", chart: block.chart }];
    if (block.kind === "table") return [{ kind: "table", table: block.table }];
    return [];
  });
}

interface AssistantMessageProps {
  entry: AssistantEntry;
  /** Solo en la Pizarra semanal: lleva la respuesta (o una gráfica/tabla) al informe. */
  onAddToReport?: (blocks: ReportableBlock[]) => void;
}

/** Respuesta de Xoco IA: pasos de consulta, texto, gráficas y tablas en orden. */
export function AssistantMessage({ entry, onAddToReport }: AssistantMessageProps) {
  const reduce = useReducedMotion();
  const streaming = entry.status === "streaming";
  const last = entry.blocks.at(-1);
  const lastTextIndex = entry.blocks.findLastIndex((block) => block.kind === "text");
  // Mientras escribe el último texto, el punto va al final del texto (como ChatGPT);
  // si después de ese texto sigue consultando, se muestra "Pensando…".
  const thinking = streaming && last?.kind !== "text";
  const mood = streaming ? (thinking ? "thinking" : "talking") : "idle";
  const plain = blocksToPlainText(entry.blocks);
  const tables = answerTables(entry.blocks);

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="group/answer flex w-full gap-2.5 sm:gap-3"
    >
      <XocoAgent size={32} sparkles={false} mood={mood} className="mt-0.5" />
      <div className="flex min-w-0 flex-1 flex-col gap-3 pt-1 text-sm leading-relaxed text-foreground">
        {entry.blocks.map((block, index) => {
          if (block.kind === "tool") {
            const done = index < entry.blocks.length - 1 || !streaming;
            if (!done) return null;
            return (
              <span key={index} className="inline-flex w-fit items-center gap-1.5 text-xs text-muted-foreground">
                <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                Consultó {block.title}
              </span>
            );
          }
          if (block.kind === "text") {
            return <TypingText key={index} text={block.text} animate={Boolean(block.fresh)} cursor={streaming && index === lastTextIndex && index === entry.blocks.length - 1} />;
          }
          if (block.kind === "chart") {
            const extra = onAddToReport && !streaming ? <AddToReportButton blocks={[{ kind: "chart", chart: block.chart }]} onAdd={onAddToReport} /> : undefined;
            return <ChatChart key={index} chart={block.chart} extraActions={extra} />;
          }
          if (block.kind === "table") {
            const extra = onAddToReport && !streaming ? <AddToReportButton blocks={[{ kind: "table", table: block.table }]} onAdd={onAddToReport} /> : undefined;
            return <ChatTable key={index} table={block.table} extraActions={extra} />;
          }
          if (block.kind === "file") return <ChatFile key={index} file={block.file} />;
          return (
            <p key={index} role="alert" className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              {block.message}
            </p>
          );
        })}

        {thinking && <ThinkingIndicator activity={last?.kind === "tool" ? last.title : undefined} />}
        {entry.status === "stopped" && <p className="text-xs text-muted-foreground">Respuesta detenida.</p>}

        {!streaming && plain && (
          <div className="-ml-1.5 flex items-center gap-0.5">
            {onAddToReport ? (
              // En la Pizarra: las dos salidas de una respuesta, con nombre.
              <>
                <CopyButton value={plain} size="sm" variant="ghost" label="Copiar" className="h-7 px-2 text-xs font-medium text-muted-foreground" />
                <AddToReportButton blocks={reportableBlocks(entry.blocks)} onAdd={onAddToReport} label="Pegar en el informe" className="mr-1" />
              </>
            ) : (
              <CopyButton value={plain} size="icon" variant="ghost" label="Copiar respuesta" className="h-7 w-7 text-muted-foreground" />
            )}
            <SpeakButton id={entry.id} text={entry.blocks.filter((block) => block.kind === "text").map((block) => (block.kind === "text" ? block.text : "")).join("\n\n")} />
            {tables.length > 0 && (
              <ExportButtons
                size="icon"
                subject="respuesta completa"
                onExcel={() => exportTablesToExcel(tables, answerTitle(entry.blocks))}
                onPdf={() => exportBlocksToPdf(entry.blocks, answerTitle(entry.blocks))}
              />
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}
