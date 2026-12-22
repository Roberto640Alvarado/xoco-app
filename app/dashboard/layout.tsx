"use client";

import { AudioLines, BookOpenCheck, CalendarDays, ClipboardCheck, History, ClipboardPen, ConciergeBell, UserCog, UserCheck, ShoppingBasket, Coins, Inbox, House, KeyRound, MessageCircle, Plug, Building2, ChefHat, CalendarCheck2, CalendarClock, ClipboardList, DollarSign, GitCompareArrows, LayoutDashboard, ListOrdered, Package, PackageMinus, PackagePlus, Receipt, ReceiptText, Search, Settings, Store, Tags, TrendingUp, Users, Wallet, Warehouse } from "lucide-react";
import { useMemo } from "react";
import { DashboardShell, type DashboardNavItem } from "@/components/layout/dashboard-shell";
import { XocoNavIcon } from "@/features/ai-xoco/components/xoco-nav-icon";
import { useMovementNotifications } from "@/features/inventory-movements/hooks/use-movement-notifications";
import { useStockRequestNotifications } from "@/features/stock-requests/hooks/use-stock-requests";
import { getDashboardPath } from "@/features/auth/utils/get-dashboard-path";
import { useAuthStore } from "@/store/auth-store";
import { useCanUseInventory } from "@/features/inventory-access/hooks/use-inventory-access";
import { useCanSeeWeeklyReport } from "@/features/weekly-reports/hooks/use-weekly-report-access";

// Todos los reportes viven en un solo bloque sin título (el usuario pidió
// quitar las secciones "General" y "Reportes"); solo "Sistema" conserva
// encabezado porque separa el panel de datos de la administración.
//
// Los ítems relacionados van agrupados en submenús colapsables (`children`)
// en vez de listarse sueltos: cada submenú es un "tipo" de dato — Productos
// (ranking, categorías y comparación entre períodos), Tráfico (visitas = tráfico de la tienda), Ventas
// (mensual/diaria y su desglose por medio de pago), Mayoreo (venta a granel
// y quién compra) y Tickets. "Cierre del mes" queda como ítem directo porque
// no comparte tipo con ninguno.
const WEEKLY_REPORT_HREF = "/dashboard/informe-semanal";

const NAV_ITEMS: DashboardNavItem[] = [
  // Inicio: bienvenida y accesos según el rol (todos los roles, también Planta).
  { label: "Inicio", href: "/dashboard/inicio", icon: House, group: "", roles: ["SUPER_ADMIN", "FINANZAS", "VENDEDOR", "PLANTA"] },
  {
    label: "Productos",
    icon: Package,
    group: "",
    children: [
      { label: "Mejores productos", href: "/dashboard/productos", icon: Package, moduleKey: "dashboard.productos" },
      { label: "Categorías", href: "/dashboard/categorias", icon: Tags, moduleKey: "dashboard.categorias" },
      { label: "Comparación", href: "/dashboard/comparacion-productos", icon: GitCompareArrows, moduleKey: "dashboard.comparacion-productos" },
    ],
  },
  {
    label: "Tráfico",
    icon: Users,
    group: "",
    children: [
      { label: "Visitas", href: "/dashboard/visitas", icon: Users, moduleKey: "dashboard.visitas" },
      { label: "Tráfico de tiendas", href: "/dashboard/trafico-tiendas", icon: Store, roles: ["SUPER_ADMIN", "FINANZAS"], moduleKey: "dashboard.trafico-tiendas" },
      { label: "Tráfico diario", href: "/dashboard/trafico-diario", icon: TrendingUp, moduleKey: "dashboard.trafico-diario" },
    ],
  },
  {
    label: "Ventas",
    icon: DollarSign,
    group: "",
    children: [
      { label: "Resumen", href: "/dashboard", icon: LayoutDashboard, moduleKey: "dashboard.resumen" },
      { label: "Venta mensual", href: "/dashboard/venta-mensual", icon: DollarSign, roles: ["SUPER_ADMIN", "FINANZAS"], moduleKey: "dashboard.venta-mensual" },
      { label: "Venta diaria", href: "/dashboard/venta-diaria", icon: CalendarClock, moduleKey: "dashboard.venta-diaria" },
      { label: "Formas de pago", href: "/dashboard/efectivo-otros-medios", icon: Wallet, moduleKey: "dashboard.efectivo-otros-medios" },
    ],
  },
  {
    label: "Mayoreo",
    icon: Building2,
    group: "",
    children: [
      { label: "Ventas mayoreo", href: "/dashboard/ventas-mayoreo", icon: Building2, roles: ["SUPER_ADMIN", "FINANZAS"], moduleKey: "dashboard.ventas-mayoreo" },
      { label: "Buscar compradores", href: "/dashboard/buscar-compradores", icon: Search, roles: ["SUPER_ADMIN", "FINANZAS"], moduleKey: "dashboard.buscar-compradores" },
    ],
  },
  {
    label: "Tickets",
    icon: Receipt,
    group: "",
    children: [
      { label: "Ticket promedio", href: "/dashboard/ticket-promedio", icon: Receipt, roles: ["SUPER_ADMIN", "FINANZAS"], moduleKey: "dashboard.ticket-promedio" },
      { label: "Ticket detallado", href: "/dashboard/ticket-detallado", icon: ListOrdered, moduleKey: "dashboard.ticket-detallado" },
      { label: "Órdenes", href: "/dashboard/ordenes", icon: ReceiptText, moduleKey: "dashboard.ordenes" },
    ],
  },
  { label: "Cierre del mes", href: "/dashboard/cierre-mes", icon: CalendarCheck2, group: "", roles: ["SUPER_ADMIN", "FINANZAS"], moduleKey: "dashboard.cierre-mes" },

  // Informe semanal por tienda: Admin y Finanzas lo arman en la Pizarra
  // (editor + números de la semana + Xoco IA para el Super admin) y la
  // tienda lo recibe, ya publicado, en "Informe semanal".
  // Pizarra semanal: la semana en curso y, aparte, el historial por tienda
  // para revisar semanas anteriores (qué se publicó y qué marcó la tienda).
  {
    label: "Pizarra semanal",
    icon: ClipboardPen,
    group: "",
    children: [
      { label: "Esta semana", href: "/dashboard/pizarra-semanal", icon: CalendarDays, roles: ["SUPER_ADMIN", "FINANZAS"], moduleKey: "dashboard.pizarra-semanal" },
      { label: "Semanas anteriores", href: "/dashboard/pizarra-semanal/semanas", icon: History, roles: ["SUPER_ADMIN", "FINANZAS"], moduleKey: "dashboard.pizarra-semanal" },
    ],
  },
  { label: "Informe semanal", href: WEEKLY_REPORT_HREF, icon: Inbox, group: "", roles: ["VENDEDOR"], moduleKey: "dashboard.informe-semanal" },

  // Listas de chequeo diarias, una opción por nivel de la tienda: la tienda
  // marca la suya; Admin y Finanzas ven el cumplimiento y editan la plantilla.
  {
    label: "Listas de chequeo",
    icon: ClipboardCheck,
    group: "",
    children: [
      { label: "Servicio", href: "/dashboard/listas-chequeo/servicio", icon: ConciergeBell, roles: ["SUPER_ADMIN", "FINANZAS", "VENDEDOR"], moduleKey: "dashboard.listas-chequeo" },
      { label: "Administrador", href: "/dashboard/listas-chequeo/administrador", icon: UserCog, roles: ["SUPER_ADMIN", "FINANZAS", "VENDEDOR"], moduleKey: "dashboard.listas-chequeo" },
      { label: "Encargado", href: "/dashboard/listas-chequeo/encargado", icon: UserCheck, roles: ["SUPER_ADMIN", "FINANZAS", "VENDEDOR"], moduleKey: "dashboard.listas-chequeo" },
      { label: "Cajero", href: "/dashboard/listas-chequeo/cajero", icon: ShoppingBasket, roles: ["SUPER_ADMIN", "FINANZAS", "VENDEDOR"], moduleKey: "dashboard.listas-chequeo" },
    ],
  },

  // Submenú Inventario (ver plan-history): pantallas separadas.
  // - Conteo: existencia por producto. Admin/Finanzas la capturan (conteo
  //   físico); el Vendedor la ve en SOLO LECTURA y solo de su tienda
  //   (assertOwnStoreOrThrow en el backend; el PUT es solo Admin/Finanzas).
  // - Movimientos: merma, regalías y degustaciones. Todos los roles; el
  //   Vendedor registra las de su tienda y solo Admin/Finanzas confirma o
  //   rechaza (con motivo).
  // - Solicitudes: la tienda pide stock, Planta responde y despacha, la
  //   tienda confirma lo que llega. Admin/Finanzas solo hacen seguimiento
  //   (y cancelan). Tiene su propio moduleKey. Planta ve esta pantalla y el
  //   Conteo de cualquier tienda en solo lectura (para saber qué mandar).
  // - Registro: línea de tiempo de entradas y salidas con fecha y hora; el
  //   Vendedor ve solo la de su tienda. Comparte moduleKey con Conteo.
  {
    label: "Inventario",
    icon: Warehouse,
    group: "",
    children: [
      { label: "Conteo", href: "/dashboard/inventario", icon: Warehouse, roles: ["SUPER_ADMIN", "FINANZAS", "VENDEDOR", "PLANTA"], moduleKey: "dashboard.inventario" },
      { label: "Solicitudes", href: "/dashboard/inventario/solicitudes", icon: PackagePlus, roles: ["SUPER_ADMIN", "FINANZAS", "VENDEDOR", "PLANTA"], moduleKey: "dashboard.inventario-solicitudes" },
      { label: "Movimientos", href: "/dashboard/inventario/movimientos", icon: PackageMinus, roles: ["SUPER_ADMIN", "FINANZAS", "VENDEDOR"], moduleKey: "dashboard.inventario-movimientos" },
      { label: "Registro", href: "/dashboard/inventario/registro", icon: ClipboardList, roles: ["SUPER_ADMIN", "FINANZAS", "VENDEDOR"], moduleKey: "dashboard.inventario" },
      // Kardex: saldo inicial, entradas, salidas y saldo final por producto,
      // descargable en PDF/Excel. El Vendedor solo el de su tienda.
      { label: "Kardex", href: "/dashboard/inventario/kardex", icon: BookOpenCheck, roles: ["SUPER_ADMIN", "FINANZAS", "VENDEDOR"], moduleKey: "dashboard.inventario" },
      // Recetas: qué ingredientes descuenta cada producto vendido, por
      // tienda. Configuración del Super admin (la API también lo exige).
      { label: "Recetas", href: "/dashboard/inventario/recetas", icon: ChefHat, roles: ["SUPER_ADMIN"] },
    ],
  },

  // Xoco IA (solo Super admin): el chat, el conector MCP para usar Xoco
  // desde Claude/ChatGPT/Gemini, las llaves de API y el gasto.
  {
    label: "Xoco IA",
    icon: XocoNavIcon,
    group: "",
    roles: ["SUPER_ADMIN"],
    // Primero lo que más se usa (el chat); la configuración al final.
    children: [
      { label: "Chat", href: "/dashboard/ia-xoco/chat", icon: MessageCircle, roles: ["SUPER_ADMIN"] },
      { label: "Voz en vivo", href: "/dashboard/ia-xoco/voz", icon: AudioLines, roles: ["SUPER_ADMIN"] },
      { label: "Conectar MCP", href: "/dashboard/ia-xoco", icon: Plug, roles: ["SUPER_ADMIN"] },
      { label: "Llaves de API", href: "/dashboard/ia-xoco/llaves", icon: KeyRound, roles: ["SUPER_ADMIN"] },
      { label: "Gasto", href: "/dashboard/ia-xoco/gasto", icon: Coins, roles: ["SUPER_ADMIN"] },
    ],
  },

  { label: "Administración", href: "/dashboard/admin", icon: Settings, group: "Sistema", roles: ["SUPER_ADMIN"] },
];

// Texto del globo según el rol: Admin/Finanzas ven lo que falta por atender;
// el Vendedor, novedades de lo suyo (envíos por recibir, cosas resueltas);
// Planta, solicitudes por responder o despachar.
function badgeLabel(role: string | undefined, count: number): string {
  if (role === "VENDEDOR") return `${count} novedad${count === 1 ? "" : "es"}`;
  if (role === "PLANTA") return `${count} por responder`;
  return `${count} por atender`;
}

// Cada pantalla de Inventario con aviso, por href.
const BADGE_HREF = {
  movements: "/dashboard/inventario/movimientos",
  requests: "/dashboard/inventario/solicitudes",
} as const;

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const role = useAuthStore((state) => state.user?.role);
  const { data: movementNotifications } = useMovementNotifications();
  const { data: requestNotifications } = useStockRequestNotifications();
  // El Vendedor solo ve la sección Inventario si habilitaron su tienda
  // (Administración → Inventario); Admin/Finanzas/Planta siempre la ven.
  const { canUse: canUseInventory } = useCanUseInventory();
  // Igual con el Informe semanal (Administración → Informe semanal).
  const { canSee: canSeeWeeklyReport } = useCanSeeWeeklyReport();

  const movementCount = movementNotifications?.movements ?? 0;
  const requestCount = requestNotifications?.pending ?? 0;

  // Mismo NAV_ITEMS, solo con los globos de Movimientos y Solicitudes
  // inyectados — se recalcula únicamente cuando cambian los contadores o
  // el rol.
  const navItems = useMemo<DashboardNavItem[]>(() => {
    const baseItems = NAV_ITEMS.filter((item) => (canUseInventory || item.label !== "Inventario") && (canSeeWeeklyReport || !("href" in item) || item.href !== WEEKLY_REPORT_HREF));
    if (movementCount + requestCount === 0) return baseItems;
    const countByHref: Record<string, number> = {
      [BADGE_HREF.movements]: movementCount,
      [BADGE_HREF.requests]: requestCount,
    };
    return baseItems.map((item) =>
      "children" in item
        ? {
            ...item,
            children: item.children.map((child) => {
              const count = countByHref[child.href];
              return count ? { ...child, badge: count, badgeLabel: badgeLabel(role, count) } : child;
            }),
          }
        : item,
    );
  }, [movementCount, requestCount, role, canUseInventory, canSeeWeeklyReport]);

  return (
    <DashboardShell navItems={navItems} dashboardHref={getDashboardPath(role)}>
      {children}
    </DashboardShell>
  );
}
