import type { JSONContent } from "@tiptap/react";
import type { AiChart, AiTable } from "@/types/ai-visuals";

/** Lo que llega de Xoco IA al informe (mismo shape que el chat). */
export type ReportAiBlock = { kind: "text"; text: string } | { kind: "chart"; chart: AiChart } | { kind: "table"; table: AiTable };

const BULLET = /^\s*[-*•]\s+/;
const NUMBERED = /^\s*\d+[.)]\s+/;
const HEADING = /^#{1,4}\s+/;

/** **negritas** y `código` → nodos de texto con marcas. */
export function inlineToContent(text: string): JSONContent[] {
  return text
    .split(/(\*\*[^*]+\*\*|`[^`]+`)/g)
    .filter((part) => part.length > 0)
    .map((part): JSONContent => {
      if (part.startsWith("**") && part.endsWith("**") && part.length > 4) return { type: "text", text: part.slice(2, -2), marks: [{ type: "bold" }] };
      if (part.startsWith("`") && part.endsWith("`") && part.length > 2) return { type: "text", text: part.slice(1, -1), marks: [{ type: "code" }] };
      return { type: "text", text: part };
    });
}

function paragraph(text: string): JSONContent {
  const content = inlineToContent(text);
  return content.length ? { type: "paragraph", content } : { type: "paragraph" };
}

/** Líneas seguidas de texto → un párrafo con saltos de línea. */
function paragraphFromLines(lines: string[]): JSONContent {
  const content: JSONContent[] = [];
  lines.forEach((line, index) => {
    if (index > 0) content.push({ type: "hardBreak" });
    content.push(...inlineToContent(line));
  });
  return content.length ? { type: "paragraph", content } : { type: "paragraph" };
}

/**
 * El markdown mínimo de las respuestas de Xoco IA (párrafos, listas con - o
 * 1., títulos con #, **negritas**) convertido a bloques del editor, para que
 * quede editable como cualquier texto del informe. Una lista pegada a un
 * párrafo ("Estrategias:" y debajo "- …") también sale como lista.
 */
export function markdownToContent(markdown: string): JSONContent[] {
  const nodes: JSONContent[] = [];
  for (const block of markdown.replace(/\r/g, "").split(/\n{2,}/)) {
    const lines = block.split("\n").filter((line) => line.trim().length > 0);
    let text: string[] = [];
    let list: { numbered: boolean; items: string[] } | null = null;

    const flushText = () => {
      if (text.length) nodes.push(paragraphFromLines(text));
      text = [];
    };
    const flushList = () => {
      if (list) {
        const current = list;
        nodes.push({
          type: current.numbered ? "orderedList" : "bulletList",
          content: current.items.map((item) => ({ type: "listItem", content: [paragraph(item)] })),
        });
      }
      list = null;
    };

    for (const line of lines) {
      const bullet = BULLET.test(line);
      const numbered = NUMBERED.test(line);
      if (bullet || numbered) {
        flushText();
        if (list && list.numbered !== numbered) flushList();
        list ??= { numbered, items: [] };
        list.items.push(line.replace(numbered ? NUMBERED : BULLET, ""));
        continue;
      }
      flushList();
      if (HEADING.test(line)) {
        flushText();
        nodes.push({ type: "heading", attrs: { level: 3 }, content: inlineToContent(line.replace(HEADING, "").replace(/\*\*/g, "")) });
        continue;
      }
      text.push(line);
    }
    flushText();
    flushList();
  }
  return nodes;
}

/** Bloques de Xoco IA → contenido del editor (texto editable, gráficas y tablas como bloques). */
export function aiBlocksToContent(blocks: ReportAiBlock[]): JSONContent[] {
  return blocks.flatMap((block): JSONContent[] => {
    if (block.kind === "text") return markdownToContent(block.text);
    if (block.kind === "chart") return [{ type: "aiChart", attrs: { chart: block.chart } }];
    return [{ type: "aiTable", attrs: { table: block.table } }];
  });
}
