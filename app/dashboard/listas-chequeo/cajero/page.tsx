import { StoreChecklistsPage } from "@/features/store-checklists/components/store-checklists-page";

// Lista de chequeo del Cajero (apertura de caja y cobro). Lógica en features/store-checklists.
export default function ListaCajeroPage() {
  return <StoreChecklistsPage level="CAJERO" />;
}
