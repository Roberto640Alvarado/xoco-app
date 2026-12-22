import { StoreChecklistsPage } from "@/features/store-checklists/components/store-checklists-page";

// Lista de chequeo del Encargado (revisiones diarias). Lógica en features/store-checklists.
export default function ListaEncargadoPage() {
  return <StoreChecklistsPage level="ENCARGADO" />;
}
