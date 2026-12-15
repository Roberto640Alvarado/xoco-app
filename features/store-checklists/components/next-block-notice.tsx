"use client";

import { AlarmClock, BellRing } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NoticeCard } from "@/design-system/components/notice-card";
import { formatRange, formatTime } from "../lib/checklist-format";
import type { ChecklistDayBlock } from "../types/store-checklists.types";

interface NextBlockNoticeProps {
  blocks: ChecklistDayBlock[];
  onGo: (blockKey: string) => void;
}

/**
 * Aviso arriba de la lista: el bloque que toca ahora (con lo que falta) o, si
 * no, el próximo con hora. La campana avisa lo mismo 15 minutos antes.
 */
export function NextBlockNotice({ blocks, onGo }: NextBlockNoticeProps) {
  const pending = (block: ChecklistDayBlock) => block.total - block.done - block.no;
  const now = blocks.find((block) => block.phase === "en-curso" && pending(block) > 0);
  const next = blocks.find((block) => block.phase === "proximo" && block.startTime);
  const target = now ?? next;
  if (!target) return null;

  const action = (
    <Button type="button" variant="secondary" size="sm" onClick={() => onGo(target.key)}>
      Ir al bloque
    </Button>
  );

  if (now) {
    return (
      <NoticeCard
        tone="warning"
        icon={BellRing}
        title={`Es hora del chequeo de ${now.label}`}
        description={`${formatRange(now.startTime, now.endTime)} · faltan ${pending(now)} de ${now.total}.`}
        action={action}
      />
    );
  }
  return (
    <NoticeCard
      tone="info"
      icon={AlarmClock}
      title={`Próximo chequeo: ${target.label}`}
      description={`Empieza a las ${formatTime(target.startTime as string)}. Te avisamos en la campana 15 minutos antes.`}
      action={action}
    />
  );
}
