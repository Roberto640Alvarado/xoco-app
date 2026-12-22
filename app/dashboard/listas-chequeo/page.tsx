import { redirect } from "next/navigation";

// "Listas de chequeo" es un submenú (Servicio, Administrador, Encargado y Cajero): la ruta base
// lleva a la primera.
export default function ListasChequeoPage() {
  redirect("/dashboard/listas-chequeo/servicio");
}
