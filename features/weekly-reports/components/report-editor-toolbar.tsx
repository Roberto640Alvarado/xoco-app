"use client";

import type { Editor } from "@tiptap/react";
import { useEditorState } from "@tiptap/react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Heading2,
  Heading3,
  Highlighter,
  Italic,
  Link2,
  List,
  ListChecks,
  ListOrdered,
  Minus,
  Quote,
  Redo2,
  Strikethrough,
  Underline,
  Undo2,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ToolButtonProps {
  icon: LucideIcon;
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
}

function ToolButton({ icon: Icon, label, active = false, disabled = false, onClick }: ToolButtonProps) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      aria-pressed={active}
      title={label}
      className={cn("h-8 w-8 shrink-0 text-muted-foreground", active && "bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary")}
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
    </Button>
  );
}

function Divider() {
  return <span className="mx-0.5 h-5 w-px shrink-0 bg-border" aria-hidden="true" />;
}

/** Barra del editor del informe: formato de texto, títulos, listas, alineación y enlaces. */
export function ReportEditorToolbar({ editor }: { editor: Editor }) {
  const state = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      bold: current.isActive("bold"),
      italic: current.isActive("italic"),
      underline: current.isActive("underline"),
      strike: current.isActive("strike"),
      highlight: current.isActive("highlight"),
      h2: current.isActive("heading", { level: 2 }),
      h3: current.isActive("heading", { level: 3 }),
      bullet: current.isActive("bulletList"),
      ordered: current.isActive("orderedList"),
      task: current.isActive("taskList"),
      quote: current.isActive("blockquote"),
      link: current.isActive("link"),
      center: current.isActive({ textAlign: "center" }),
      right: current.isActive({ textAlign: "right" }),
      canUndo: current.can().undo(),
      canRedo: current.can().redo(),
    }),
  });

  const chain = () => editor.chain().focus();

  function toggleLink() {
    if (state.link) {
      chain().extendMarkRange("link").unsetLink().run();
      return;
    }
    const href = window.prompt("Dirección del enlace (https://…)", "https://");
    if (!href || href === "https://") return;
    chain().extendMarkRange("link").setLink({ href: href.trim() }).run();
  }

  return (
    <div role="toolbar" aria-label="Formato del informe" className="flex items-center gap-0.5 overflow-x-auto border-b border-border bg-card/95 px-2 py-1.5 backdrop-blur">
      <ToolButton icon={Undo2} label="Deshacer" disabled={!state.canUndo} onClick={() => chain().undo().run()} />
      <ToolButton icon={Redo2} label="Rehacer" disabled={!state.canRedo} onClick={() => chain().redo().run()} />
      <Divider />
      <ToolButton icon={Heading2} label="Título" active={state.h2} onClick={() => chain().toggleHeading({ level: 2 }).run()} />
      <ToolButton icon={Heading3} label="Subtítulo" active={state.h3} onClick={() => chain().toggleHeading({ level: 3 }).run()} />
      <Divider />
      <ToolButton icon={Bold} label="Negrita" active={state.bold} onClick={() => chain().toggleBold().run()} />
      <ToolButton icon={Italic} label="Cursiva" active={state.italic} onClick={() => chain().toggleItalic().run()} />
      <ToolButton icon={Underline} label="Subrayado" active={state.underline} onClick={() => chain().toggleUnderline().run()} />
      <ToolButton icon={Strikethrough} label="Tachado" active={state.strike} onClick={() => chain().toggleStrike().run()} />
      <ToolButton icon={Highlighter} label="Resaltar" active={state.highlight} onClick={() => chain().toggleHighlight().run()} />
      <Divider />
      <ToolButton icon={List} label="Lista" active={state.bullet} onClick={() => chain().toggleBulletList().run()} />
      <ToolButton icon={ListOrdered} label="Lista numerada" active={state.ordered} onClick={() => chain().toggleOrderedList().run()} />
      <ToolButton icon={ListChecks} label="Pendientes" active={state.task} onClick={() => chain().toggleTaskList().run()} />
      <ToolButton icon={Quote} label="Cita" active={state.quote} onClick={() => chain().toggleBlockquote().run()} />
      <ToolButton icon={Minus} label="Separador" onClick={() => chain().setHorizontalRule().run()} />
      <Divider />
      <ToolButton icon={AlignLeft} label="Alinear a la izquierda" active={!state.center && !state.right} onClick={() => chain().setTextAlign("left").run()} />
      <ToolButton icon={AlignCenter} label="Centrar" active={state.center} onClick={() => chain().setTextAlign("center").run()} />
      <ToolButton icon={AlignRight} label="Alinear a la derecha" active={state.right} onClick={() => chain().setTextAlign("right").run()} />
      <Divider />
      <ToolButton icon={Link2} label={state.link ? "Quitar enlace" : "Enlace"} active={state.link} onClick={toggleLink} />
    </div>
  );
}
