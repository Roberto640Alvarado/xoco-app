// Mismo shape que xoco-api/src/store-checklists/doc/store-checklist.doc.ts.

export type ChecklistLevel = "SERVICIO" | "ADMINISTRADOR" | "ENCARGADO" | "CAJERO";
export type ChecklistStatus = "HECHO" | "NO";
export type BlockPhase = "sin-horario" | "proximo" | "en-curso" | "terminado";

export interface ChecklistActivity {
  id: string;
  title: string;
  /** Minutos estimados (columna "T" del Excel). */
  minutes: number | null;
}

export interface ChecklistMark {
  status: ChecklistStatus;
  note: string | null;
  byEmail: string;
  byName: string | null;
  at: string;
}

export interface ChecklistDayItem extends ChecklistActivity {
  mark: ChecklistMark | null;
}

export interface ChecklistCount {
  done: number;
  no: number;
  total: number;
}

export interface ChecklistDayBlock extends ChecklistCount {
  key: string;
  label: string;
  startTime: string | null;
  endTime: string | null;
  phase: BlockPhase;
  minutes: number;
  items: ChecklistDayItem[];
}

export interface ChecklistDayLevel extends ChecklistCount {
  level: ChecklistLevel;
  label: string;
  minutes: number;
  blocks: ChecklistDayBlock[];
}

export interface ChecklistDay {
  posConfigId: number;
  storeName: string;
  date: string;
  isToday: boolean;
  editable: boolean;
  levels: ChecklistDayLevel[];
}

export interface ChecklistWeekCell {
  date: string;
  future: boolean;
  servicio: ChecklistCount;
  administrador: ChecklistCount;
  /** Opcionales mientras la API no los mande (ver levelCount). */
  encargado?: ChecklistCount;
  cajero?: ChecklistCount;
}

export interface ChecklistWeek {
  weekStart: string;
  weekEnd: string;
  today: string;
  dates: string[];
  stores: { posConfigId: number; storeName: string; days: ChecklistWeekCell[] }[];
}

export interface ChecklistBlockTemplate {
  key: string;
  level: ChecklistLevel;
  label: string;
  startTime: string | null;
  endTime: string | null;
  order: number;
  items: ChecklistActivity[];
}

export interface SetChecklistMarkPayload {
  blockKey: string;
  itemId: string;
  status: ChecklistStatus | null;
  note?: string;
}

export type SaveChecklistBlockPayload = Omit<ChecklistBlockTemplate, "key">;
