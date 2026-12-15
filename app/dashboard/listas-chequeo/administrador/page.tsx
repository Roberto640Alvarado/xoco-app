import { StoreChecklistsPage } from "@/features/store-checklists/components/store-checklists-page";

// Lista de chequeo del Administrador de la tienda (por horario). Lógica en features/store-checklists.
export default function ListaAdministradorPage() {
  return <StoreChecklistsPage level="ADMINISTRADOR" />;
}
