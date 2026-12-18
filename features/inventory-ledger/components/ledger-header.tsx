import type { ReactNode } from "react";
import { History } from "lucide-react";
import { SectionCard } from "@/design-system/components/section-card";

/** Encabezado de Inventario › Registro: título, frase y los controles (tienda, fechas, exportar, ayuda). */
export function LedgerHeader({ children }: { children: ReactNode }) {
  return (
    <SectionCard
      icon={History}
      title="Registro"
      description="Todo lo que entró y salió de la tienda, con fecha y hora."
      tourId="ledger-toolbar"
      singleLineControls
      className="sm:flex-col sm:items-stretch xl:flex-row xl:items-center"
    >
      {children}
    </SectionCard>
  );
}
