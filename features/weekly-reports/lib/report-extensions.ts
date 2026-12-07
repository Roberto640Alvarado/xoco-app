import { Node, ReactNodeViewRenderer, mergeAttributes, type Extensions } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import TextAlign from "@tiptap/extension-text-align";
import Highlight from "@tiptap/extension-highlight";
import { TaskItem, TaskList } from "@tiptap/extension-list";
import { Placeholder } from "@tiptap/extensions";
import { AiChartNodeView, AiTableNodeView } from "../components/ai-visual-node-view";

// Bloques del editor del informe. Deben coincidir con la lista que acepta la
// API (xoco-api, src/weekly-reports/utils/report-content.util.ts): títulos
// (H2/H3), párrafos, listas, listas de pendientes, citas, separador y las
// gráficas/tablas de Xoco IA. Nada de HTML libre.

/** Atributo guardado como JSON (al copiar y pegar entre informes viaja en data-*). */
function jsonAttribute(name: string) {
  return {
    default: null,
    parseHTML: (element: HTMLElement) => {
      const raw = element.getAttribute(`data-${name}`);
      if (!raw) return null;
      try {
        return JSON.parse(raw) as unknown;
      } catch {
        return null;
      }
    },
    renderHTML: (attributes: Record<string, unknown>) => ({ [`data-${name}`]: JSON.stringify(attributes[name]) }),
  };
}

/** Gráfica de Xoco IA (barras, líneas, área o pastel) guardada como datos. */
export const AiChartNode = Node.create({
  name: "aiChart",
  group: "block",
  atom: true,
  draggable: true,
  selectable: true,
  addAttributes() {
    return { chart: jsonAttribute("chart") };
  },
  parseHTML() {
    return [{ tag: 'div[data-type="ai-chart"]' }];
  },
  renderHTML({ HTMLAttributes }) {
    return ["div", mergeAttributes(HTMLAttributes, { "data-type": "ai-chart" })];
  },
  addNodeView() {
    return ReactNodeViewRenderer(AiChartNodeView);
  },
});

/** Tabla de Xoco IA guardada como datos. */
export const AiTableNode = Node.create({
  name: "aiTable",
  group: "block",
  atom: true,
  draggable: true,
  selectable: true,
  addAttributes() {
    return { table: jsonAttribute("table") };
  },
  parseHTML() {
    return [{ tag: 'div[data-type="ai-table"]' }];
  },
  renderHTML({ HTMLAttributes }) {
    return ["div", mergeAttributes(HTMLAttributes, { "data-type": "ai-table" })];
  },
  addNodeView() {
    return ReactNodeViewRenderer(AiTableNodeView);
  },
});

export const REPORT_PLACEHOLDER = "Escribe aquí el informe de la semana: logros, estrategias y pendientes. También puedes traer respuestas de Xoco IA.";

/** Extensiones del informe; `placeholder` solo en la Pizarra (editable). */
export function reportExtensions(placeholder?: string): Extensions {
  return [
    StarterKit.configure({
      heading: { levels: [2, 3] },
      codeBlock: false,
      link: {
        openOnClick: false,
        autolink: true,
        defaultProtocol: "https",
        protocols: ["http", "https", "mailto"],
        HTMLAttributes: { target: "_blank", rel: "noopener noreferrer nofollow" },
      },
    }),
    TextAlign.configure({ types: ["heading", "paragraph"], alignments: ["left", "center", "right"] }),
    Highlight,
    TaskList,
    TaskItem.configure({ nested: true }),
    AiChartNode,
    AiTableNode,
    ...(placeholder ? [Placeholder.configure({ placeholder })] : []),
  ];
}
