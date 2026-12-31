import {
  AudioLines,
  Building2,
  CalendarCheck2,
  CalendarClock,
  ClipboardPen,
  DollarSign,
  GitCompareArrows,
  Inbox,
  LayoutDashboard,
  ListOrdered,
  KeyRound,
  KeySquare,
  Package,
  Palette,
  Receipt,
  ReceiptText,
  Search,
  Settings,
  ShieldCheck,
  Store,
  Tags,
  TrendingUp,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { GuideRole, TourStep } from "@/features/inventory-guide/content";

// Contenido de la guía de las secciones de reportes (Ventas, Tráfico,
// Productos, Tickets, Mayoreo y Cierre del mes): el texto breve de la card,
// qué puede y qué no puede hacer cada rol y los pasos del tour guiado.
// Admin y Finanzas comparten casi todo ("staff"); el Vendedor solo ve los
// datos de su tienda. Cada pantalla dice solo lo que le toca al rol.
//
// Los pasos apuntan a la card de encabezado (data-tour="report-header") y a
// los bloques que le siguen: `report-header + *` es el primero, y
// `report-header + * + *` el segundo.

export type ReportPageKey =
  | "resumen"
  | "venta-mensual"
  | "venta-diaria"
  | "formas-de-pago"
  | "visitas"
  | "trafico-tiendas"
  | "trafico-diario"
  | "productos"
  | "categorias"
  | "comparacion-productos"
  | "ventas-mayoreo"
  | "buscar-compradores"
  | "ticket-promedio"
  | "ticket-detallado"
  | "ordenes"
  | "cierre-mes"
  | "pizarra-semanal"
  | "informe-semanal"
  | "admin-inicio"
  | "admin-odoo"
  | "admin-llaves-api"
  | "admin-usuarios"
  | "admin-permisos"
  | "admin-diseno"
  | "voz-en-vivo";

/** Texto para Admin y Finanzas (`staff`) y, si cambia, para el Vendedor. */
interface RoleText {
  staff: string;
  vendedor?: string;
}

interface RoleList {
  staff?: string[];
  vendedor?: string[];
}

interface ReportGuide {
  title: string;
  icon: LucideIcon;
  /** Quién puede abrir la pantalla (el Admin puede angostarlo en Permisos). */
  roles: GuideRole[];
  /** Frase corta de la card de encabezado. */
  brief: RoleText;
  /** Qué es la pantalla (primer paso del tour y modal). */
  intro: RoleText;
  /** Cómo se elige la tienda: "select" (selector, o todas), "all" (siempre
   * todas las tiendas) o "none" (la pantalla no es por tienda). */
  storeAccess?: "select" | "all" | "none";
  extraCan?: RoleList;
  extraCannot?: RoleList;
  /** Reemplaza por completo las listas Puedes / No puedes (pantallas de
   * Administración, que no son de reportes). */
  permissions?: { can: string[]; cannot: string[] };
  /** Pasos del tour después de la bienvenida. */
  steps: { staff: TourStep[]; vendedor?: TourStep[] };
}

const HEADER = '[data-tour="report-header"]';
const FIRST = `${HEADER} + *`;
const SECOND = `${HEADER} + * + *`;
const THIRD = `${HEADER} + * + * + *`;
const GOAL_CONFIG = '[data-tour="goal-config"]';

const ALL_ROLES: GuideRole[] = ["admin", "finanzas", "vendedor"];
const STAFF_ROLES: GuideRole[] = ["admin", "finanzas"];

const headerStep = (staff: string, vendedor?: string): { staff: TourStep; vendedor: TourStep } => ({
  staff: { target: HEADER, title: "Filtros y exportar", description: staff, side: "bottom" },
  vendedor: { target: HEADER, title: "Filtros y exportar", description: vendedor ?? staff, side: "bottom" },
});

const DATE_STORE_HEADER = headerStep(
  "Elige el rango de fechas y la tienda, o todas las tiendas. Exporta lo que ves a Excel.",
  "Elige el rango de fechas. La tienda es la tuya y no se puede cambiar. Exporta lo que ves a Excel.",
);

const MONTH_STORE_HEADER = headerStep(
  "Cambia de mes con las flechas, elige una tienda o todas, y exporta a Excel.",
  "Cambia de mes con las flechas. La tienda es la tuya y no se puede cambiar. Exporta a Excel.",
);

const GOAL_CONFIG_STEP: TourStep = {
  target: GOAL_CONFIG,
  title: "Configurar %",
  description:
    "Define el porcentaje de crecimiento que se suma al total real del mes anterior para calcular la meta de cada tienda.",
  side: "bottom",
};

const SET_GOAL_CAN = ["Configurar el % de crecimiento con el que se calcula la meta del mes."];
const SEE_GOAL_CANNOT = ["Cambiar las metas: las configuran Admin y Finanzas."];

export const REPORT_GUIDES: Record<ReportPageKey, ReportGuide> = {
  resumen: {
    title: "Resumen",
    icon: LayoutDashboard,
    roles: ALL_ROLES,
    brief: { staff: "Ventas, impuestos y venta promedio del rango.", vendedor: "La venta de tu tienda en el rango elegido." },
    intro: {
      staff:
        "Resumen de la venta de Odoo en el rango de fechas: ingresos, impuestos, ingresos netos y venta promedio, más la venta día por día.",
      vendedor:
        "Resumen de la venta de tu tienda en el rango de fechas: ingresos, impuestos, ingresos netos y venta promedio, más la venta día por día.",
    },
    steps: {
      staff: [
        DATE_STORE_HEADER.staff,
        { target: FIRST, title: "Cifras del rango", description: "Ingresos totales, impuestos (IVA), ingresos netos y venta promedio por orden.", side: "bottom" },
        { target: SECOND, title: "Ventas por día", description: "Los ingresos brutos de cada día; la línea punteada es el promedio por día. Cambia entre área y barras.", side: "top" },
        { target: THIRD, title: "Detalle por día", description: "Órdenes, ingresos, IVA, netos y venta promedio de cada día. Ordénalos por fecha o por más y menos venta.", side: "top" },
      ],
      vendedor: [
        DATE_STORE_HEADER.vendedor,
        { target: FIRST, title: "Cifras de tu tienda", description: "Ingresos totales, impuestos (IVA), ingresos netos y venta promedio por orden de tu tienda.", side: "bottom" },
        { target: SECOND, title: "Ventas por día", description: "Los ingresos brutos de cada día; la línea punteada es el promedio por día. Cambia entre área y barras.", side: "top" },
        { target: THIRD, title: "Detalle por día", description: "Órdenes, ingresos, IVA, netos y venta promedio de cada día. Ordénalos por fecha o por más y menos venta.", side: "top" },
      ],
    },
  },

  "venta-mensual": {
    title: "Venta mensual",
    icon: DollarSign,
    roles: STAFF_ROLES,
    storeAccess: "all",
    brief: { staff: "Meta de venta del mes y avance por tienda." },
    intro: {
      staff:
        "Compara la venta real del mes contra su meta, tienda por tienda. La meta parte del total real del mes anterior más un porcentaje de crecimiento.",
    },
    extraCan: { staff: SET_GOAL_CAN },
    steps: {
      staff: [
        headerStep("Cambia de mes con las flechas, configura el porcentaje y exporta a Excel.").staff,
        GOAL_CONFIG_STEP,
        { target: FIRST, title: "Cifras del mes", description: "Venta a la fecha, cumplimiento, valor pendiente y venta diaria necesaria de todas las tiendas.", side: "bottom" },
        { target: SECOND, title: "Alcance por tienda", description: "Venta a la fecha contra la meta de cada tienda.", side: "top" },
        { target: THIRD, title: "Venta por tienda", description: "Venta real del mes, meta, alcance (%) y valor pendiente de cada tienda. La última fila es el total.", side: "top" },
      ],
    },
  },

  "venta-diaria": {
    title: "Venta diaria",
    icon: CalendarClock,
    roles: ALL_ROLES,
    brief: { staff: "Venta por día del mes y los dos anteriores.", vendedor: "Tu venta por día, mes contra mes." },
    intro: {
      staff: "Venta en dólares día por día: el mes elegido contra los dos meses anteriores, con su avance contra la meta del mes.",
      vendedor: "Venta en dólares de tu tienda día por día: el mes elegido contra los dos meses anteriores, con su avance contra la meta del mes.",
    },
    extraCannot: { vendedor: SEE_GOAL_CANNOT },
    steps: {
      staff: [
        MONTH_STORE_HEADER.staff,
        { target: FIRST, title: "Avance del mes", description: "Venta a la fecha, alcance de la meta, promedio por día contra el mes anterior y el mejor día.", side: "bottom" },
        { target: SECOND, title: "Mes contra mes", description: "La venta de cada día de los dos meses anteriores, alineada por número de día.", side: "top" },
        { target: THIRD, title: "Por tienda", description: "La venta de cada día del mes elegido, con la parte de cada tienda.", side: "top" },
        { target: `${HEADER} + * + * + * + *`, title: "Día por día", description: "La venta de cada día del mes elegido y de los dos meses anteriores, con su total.", side: "top" },
      ],
      vendedor: [
        MONTH_STORE_HEADER.vendedor,
        { target: FIRST, title: "Avance de tu tienda", description: "Venta a la fecha, alcance de la meta, promedio por día contra el mes anterior y tu mejor día.", side: "bottom" },
        { target: SECOND, title: "Mes contra mes", description: "La venta de cada día de los dos meses anteriores, alineada por número de día.", side: "top" },
        { target: `${HEADER} + * + * + * + *`, title: "Día por día", description: "La venta de cada día del mes elegido y de los dos meses anteriores, con su total.", side: "top" },
      ],
    },
  },

  "formas-de-pago": {
    title: "Formas de pago",
    icon: Wallet,
    roles: ALL_ROLES,
    brief: { staff: "Cómo pagan los clientes.", vendedor: "Cómo pagan los clientes de tu tienda." },
    intro: {
      staff: "Venta por forma de pago (efectivo y otros medios) en el rango de fechas, con el detalle por método.",
      vendedor: "Venta de tu tienda por forma de pago (efectivo y otros medios) en el rango de fechas, con el detalle por método.",
    },
    steps: {
      staff: [
        DATE_STORE_HEADER.staff,
        { target: FIRST, title: "Efectivo y otros medios", description: "Cuánto se cobró en efectivo, cuánto con otros medios y el total.", side: "bottom" },
        { target: SECOND, title: "Por método de pago", description: "La venta de cada método; el color es su tipo (efectivo, tarjeta / transferencia, cuenta de cliente…).", side: "top" },
        { target: THIRD, title: "Detalle", description: "Pagos, total y % del total de cada método, con el total al final.", side: "top" },
      ],
      vendedor: [
        DATE_STORE_HEADER.vendedor,
        { target: FIRST, title: "Efectivo y otros medios", description: "Cuánto se cobró en tu tienda en efectivo, cuánto con otros medios y el total.", side: "bottom" },
        { target: SECOND, title: "Por método de pago", description: "La venta de cada método; el color es su tipo (efectivo, tarjeta / transferencia, cuenta de cliente…).", side: "top" },
        { target: THIRD, title: "Detalle", description: "Pagos, total y % del total de cada método, con el total al final.", side: "top" },
      ],
    },
  },

  visitas: {
    title: "Visitas",
    icon: Users,
    roles: ALL_ROLES,
    brief: { staff: "Visitas (órdenes) por día.", vendedor: "Visitas a tu tienda por día." },
    intro: {
      staff: "Las visitas son las órdenes del día: sirven como medida del tráfico de la tienda en el rango de fechas.",
      vendedor: "Las visitas son las órdenes del día en tu tienda: sirven como medida de su tráfico en el rango de fechas.",
    },
    steps: {
      staff: [
        DATE_STORE_HEADER.staff,
        { target: FIRST, title: "Cifras del rango", description: "Visitas totales, promedio por día, el mejor día y los últimos 7 días contra los 7 anteriores.", side: "bottom" },
        { target: SECOND, title: "Visitas por día", description: "Las órdenes de cada día; la línea punteada es el promedio. Cambia entre área y barras.", side: "top" },
        { target: THIRD, title: "Detalle por día", description: "Las órdenes de cada día. Ordénalas por fecha o por más y menos visitas.", side: "top" },
      ],
      vendedor: [
        DATE_STORE_HEADER.vendedor,
        { target: FIRST, title: "Cifras de tu tienda", description: "Visitas totales, promedio por día, tu mejor día y los últimos 7 días contra los 7 anteriores.", side: "bottom" },
        { target: SECOND, title: "Visitas por día", description: "Las órdenes de cada día; la línea punteada es el promedio. Cambia entre área y barras.", side: "top" },
        { target: THIRD, title: "Detalle por día", description: "Las órdenes de cada día. Ordénalas por fecha o por más y menos visitas.", side: "top" },
      ],
    },
  },

  "trafico-tiendas": {
    title: "Tráfico de tiendas",
    icon: Store,
    roles: STAFF_ROLES,
    storeAccess: "all",
    brief: { staff: "Meta de tráfico y avance por tienda." },
    intro: {
      staff:
        "Compara el tráfico (órdenes) real del mes contra su meta, tienda por tienda, con la proyección de cierre. La meta parte del total real del mes anterior más un porcentaje.",
    },
    extraCan: { staff: SET_GOAL_CAN },
    steps: {
      staff: [
        headerStep("Cambia de mes con las flechas, configura el porcentaje y exporta a Excel.").staff,
        GOAL_CONFIG_STEP,
        { target: FIRST, title: "Cifras del mes", description: "Visitas a la fecha, alcance de la meta, proyección de cierre y visitas diarias necesarias de todas las tiendas.", side: "bottom" },
        { target: SECOND, title: "Alcance por tienda", description: "Visitas a la fecha contra la meta de cada tienda.", side: "top" },
        { target: THIRD, title: "Avance por tienda", description: "Órdenes reales del mes, meta, alcance (%) y proyección de cierre de cada tienda, con el total al final.", side: "top" },
      ],
    },
  },

  "trafico-diario": {
    title: "Tráfico diario",
    icon: TrendingUp,
    roles: ALL_ROLES,
    brief: { staff: "Órdenes por día del mes y los dos anteriores.", vendedor: "El tráfico de tu tienda por día." },
    intro: {
      staff: "Órdenes día por día: el mes elegido contra los dos meses anteriores, con su avance contra la meta de tráfico.",
      vendedor: "Órdenes de tu tienda día por día: el mes elegido contra los dos meses anteriores, con su avance contra la meta de tráfico.",
    },
    extraCannot: { vendedor: SEE_GOAL_CANNOT },
    steps: {
      staff: [
        MONTH_STORE_HEADER.staff,
        { target: FIRST, title: "Avance del mes", description: "Visitas a la fecha, alcance de la meta, promedio por día contra el mes anterior y el mejor día.", side: "bottom" },
        { target: SECOND, title: "Mes contra mes", description: "Cada día del mes elegido contra el mismo día del mes anterior.", side: "top" },
        { target: THIRD, title: "Por tienda", description: "Una línea por tienda con sus órdenes de cada día.", side: "top" },
        { target: `${HEADER} + * + * + * + *`, title: "Día por día", description: "Las órdenes de cada día del mes elegido y de los dos meses anteriores, con su total.", side: "top" },
      ],
      vendedor: [
        MONTH_STORE_HEADER.vendedor,
        { target: FIRST, title: "Avance de tu tienda", description: "Visitas a la fecha, alcance de la meta, promedio por día contra el mes anterior y tu mejor día.", side: "bottom" },
        { target: SECOND, title: "Mes contra mes", description: "Cada día del mes elegido contra el mismo día del mes anterior.", side: "top" },
        { target: `${HEADER} + * + * + * + *`, title: "Día por día", description: "Las órdenes de cada día del mes elegido y de los dos meses anteriores, con su total.", side: "top" },
      ],
    },
  },

  productos: {
    title: "Mejores productos",
    icon: Package,
    roles: ALL_ROLES,
    brief: { staff: "Productos más y menos vendidos.", vendedor: "Los productos que más y menos se venden en tu tienda." },
    intro: {
      staff: "Rankings de productos por unidades y por Kg (a granel) en el rango de fechas. Para comparar dos períodos, usa Productos → Comparación.",
      vendedor: "Rankings de los productos de tu tienda por unidades y por Kg (a granel) en el rango de fechas. Para comparar dos períodos, usa Productos → Comparación.",
    },
    steps: {
      staff: [
        DATE_STORE_HEADER.staff,
        { target: FIRST, title: "Más y menos vendidos", description: "Por unidades. Cambia entre Gráfica y Tabla y elige cuántos productos ver (Top 5 a 50).", side: "top" },
        { target: SECOND, title: "A granel", description: "Los productos que se venden por Kg, en su propio ranking.", side: "top" },
      ],
      vendedor: [
        DATE_STORE_HEADER.vendedor,
        { target: FIRST, title: "Más y menos vendidos", description: "Por unidades. Cambia entre Gráfica y Tabla y elige cuántos productos ver (Top 5 a 50).", side: "top" },
        { target: SECOND, title: "A granel", description: "Los productos que se venden por Kg, en su propio ranking.", side: "top" },
      ],
    },
  },

  categorias: {
    title: "Categorías",
    icon: Tags,
    roles: ALL_ROLES,
    brief: { staff: "Top de productos por categoría.", vendedor: "Top de productos por categoría en tu tienda." },
    intro: {
      staff: "Las categorías ordenadas por venta total y, dentro de cada una, sus productos más vendidos por dinero o por unidad.",
      vendedor: "Las categorías de tu tienda ordenadas por venta total y, dentro de cada una, sus productos más vendidos por dinero o por unidad.",
    },
    steps: {
      staff: [
        DATE_STORE_HEADER.staff,
        { target: FIRST, title: "Cómo ordenar", description: "Cambia entre \"Por dinero\" y \"Por unidad\", y cuántos productos ver por categoría (Top 5 a 50).", side: "bottom" },
        { target: SECOND, title: "Una card por categoría", description: "Los productos más vendidos de cada categoría, de la que más vende a la que menos. Cambia entre Gráfica y Tabla en cada una.", side: "top" },
      ],
      vendedor: [
        DATE_STORE_HEADER.vendedor,
        { target: FIRST, title: "Cómo ordenar", description: "Cambia entre \"Por dinero\" y \"Por unidad\", y cuántos productos ver por categoría (Top 5 a 50).", side: "bottom" },
        { target: SECOND, title: "Una card por categoría", description: "Los productos más vendidos de cada categoría de tu tienda, de la que más vende a la que menos. Cambia entre Gráfica y Tabla en cada una.", side: "top" },
      ],
    },
  },

  "comparacion-productos": {
    title: "Comparación de productos",
    icon: GitCompareArrows,
    roles: ALL_ROLES,
    brief: { staff: "Compara la venta de cada producto entre dos períodos.", vendedor: "Compara la venta de los productos de tu tienda entre dos períodos." },
    intro: {
      staff: "Elige dos períodos y compara, producto por producto, las unidades y los ingresos. Por defecto, el mes actual contra el mes anterior.",
      vendedor: "Elige dos períodos y compara, producto por producto, las unidades y los ingresos de tu tienda. Por defecto, el mes actual contra el mes anterior.",
    },
    steps: {
      staff: [
        headerStep(
          "Elige qué comparar: el mes actual contra el anterior, dos meses o dos rangos personalizados. Elige la tienda, o todas, y exporta a Excel.",
          "Elige qué comparar: el mes actual contra el anterior, dos meses o dos rangos personalizados. La tienda es la tuya y no se puede cambiar.",
        ).staff,
        { target: FIRST, title: "Totales", description: "Unidades, ingresos y productos distintos vendidos. Arriba el período A (café) con su cambio y abajo el período B (gris).", side: "bottom" },
        { target: SECOND, title: "Gráfica", description: "Cada producto con una barra por período. Cambia entre unidades e ingresos, el orden y el Top (5 a 50).", side: "top" },
        { target: THIRD, title: "Tabla", description: "Todos los productos con su cambio en unidades y en dinero. Busca un producto con el filtro de la columna.", side: "top" },
      ],
      vendedor: [
        headerStep(
          "Elige qué comparar: el mes actual contra el anterior, dos meses o dos rangos personalizados. La tienda es la tuya y no se puede cambiar.",
        ).vendedor,
        { target: FIRST, title: "Totales", description: "Unidades, ingresos y productos distintos vendidos de tu tienda. Arriba el período A (café) con su cambio y abajo el período B (gris).", side: "bottom" },
        { target: SECOND, title: "Gráfica", description: "Cada producto con una barra por período. Cambia entre unidades e ingresos, el orden y el Top (5 a 50).", side: "top" },
        { target: THIRD, title: "Tabla", description: "Todos los productos con su cambio en unidades y en dinero. Busca un producto con el filtro de la columna.", side: "top" },
      ],
    },
  },

  "ventas-mayoreo": {
    title: "Ventas mayoreo",
    icon: Building2,
    roles: STAFF_ROLES,
    storeAccess: "none",
    brief: { staff: "Meta de venta por cliente de mayoreo." },
    intro: {
      staff: "Compara la venta real del mes de cada cliente de mayoreo contra su meta. La meta parte del total real del mes anterior más un porcentaje.",
    },
    extraCan: { staff: SET_GOAL_CAN },
    steps: {
      staff: [
        headerStep("Cambia de mes con las flechas, configura el porcentaje y exporta a Excel.").staff,
        GOAL_CONFIG_STEP,
        { target: FIRST, title: "Cifras del mes", description: "Venta a la fecha, cumplimiento, valor pendiente y el cambio contra el mes anterior de todo el mayoreo.", side: "bottom" },
        { target: SECOND, title: "Alcance por cliente", description: "Venta a la fecha contra la meta de cada cliente de mayoreo.", side: "top" },
        { target: THIRD, title: "Mes contra mes", description: "La venta de cada cliente en el mes elegido contra el mes anterior.", side: "top" },
        { target: `${HEADER} + * + * + * + *`, title: "Venta por cliente", description: "Venta real del mes, meta, alcance (%) y valor pendiente de cada cliente, con el total al final. Abajo, el desglose por comprador.", side: "top" },
      ],
    },
  },

  "buscar-compradores": {
    title: "Buscar compradores",
    icon: Search,
    roles: STAFF_ROLES,
    storeAccess: "none",
    brief: { staff: "Encuentra a un cliente y lo que compró." },
    intro: {
      staff: "Busca por nombre a cualquier cliente con facturas en el rango de fechas, no solo a los de mayoreo fijos.",
    },
    steps: {
      staff: [
        headerStep("Elige el rango de fechas y exporta los resultados a Excel.").staff,
        { target: FIRST, title: "Buscar y resultados", description: "Escribe el nombre del comprador o de su empresa. Verás cada uno con su empresa matriz, facturas, ingresos y su % de los resultados.", side: "top" },
      ],
    },
  },

  "ticket-promedio": {
    title: "Ticket promedio",
    icon: Receipt,
    roles: STAFF_ROLES,
    storeAccess: "all",
    brief: { staff: "Meta de ticket promedio por tienda." },
    intro: {
      staff: "Compara el ticket promedio real del mes contra su meta, tienda por tienda. La meta parte del mes anterior más un porcentaje de crecimiento.",
    },
    extraCan: { staff: SET_GOAL_CAN },
    steps: {
      staff: [
        headerStep("Cambia de mes con las flechas, configura el porcentaje y exporta a Excel.").staff,
        GOAL_CONFIG_STEP,
        { target: FIRST, title: "Cifras del mes", description: "Ticket promedio entre tiendas, cumplimiento, diferencia contra la meta y cuántas tiendas están en meta.", side: "bottom" },
        { target: SECOND, title: "Ticket contra meta", description: "El ticket promedio de cada tienda junto a su meta.", side: "top" },
        { target: THIRD, title: "Ticket por tienda", description: "Ticket real del mes, meta, diferencia y cumplimiento de cada tienda. La última fila es el promedio.", side: "top" },
      ],
    },
  },

  "ticket-detallado": {
    title: "Ticket detallado",
    icon: ListOrdered,
    roles: ALL_ROLES,
    brief: { staff: "Ticket promedio por día.", vendedor: "El ticket promedio de tu tienda por día." },
    intro: {
      staff: "Ticket promedio día por día: el mes elegido contra los dos meses anteriores, con su avance contra la meta del mes.",
      vendedor: "Ticket promedio de tu tienda día por día: el mes elegido contra los dos meses anteriores, con su avance contra la meta del mes.",
    },
    extraCannot: { vendedor: SEE_GOAL_CANNOT },
    steps: {
      staff: [
        MONTH_STORE_HEADER.staff,
        { target: FIRST, title: "Avance del mes", description: "Ticket a la fecha, alcance de la meta, cambio contra el mes anterior y el mejor ticket del mes.", side: "bottom" },
        { target: SECOND, title: "Mes contra mes", description: "El ticket promedio de cada día de los dos meses anteriores, alineado por número de día.", side: "top" },
        { target: THIRD, title: "Por tienda", description: "Una línea por tienda con su ticket promedio de cada día.", side: "top" },
        { target: `${HEADER} + * + * + * + *`, title: "Día por día", description: "El ticket de cada día del mes elegido y de los dos meses anteriores, con su promedio.", side: "top" },
      ],
      vendedor: [
        MONTH_STORE_HEADER.vendedor,
        { target: FIRST, title: "Avance de tu tienda", description: "Ticket a la fecha, alcance de la meta, cambio contra el mes anterior y tu mejor ticket del mes.", side: "bottom" },
        { target: SECOND, title: "Mes contra mes", description: "El ticket promedio de cada día de los dos meses anteriores, alineado por número de día.", side: "top" },
        { target: `${HEADER} + * + * + * + *`, title: "Día por día", description: "El ticket de cada día del mes elegido y de los dos meses anteriores, con su promedio.", side: "top" },
      ],
    },
  },

  ordenes: {
    title: "Órdenes",
    icon: ReceiptText,
    roles: ALL_ROLES,
    brief: { staff: "Cada orden de caja, a detalle.", vendedor: "Cada orden de tu tienda, a detalle." },
    intro: {
      staff: "Todas las órdenes de caja del rango de fechas, con su tienda, cajero, cliente, productos y pago. Abre una para ver qué se compró, los impuestos y el cambio.",
      vendedor: "Las órdenes de caja de tu tienda en el rango de fechas, con su cajero, cliente, productos y pago. Abre una para ver qué se compró, los impuestos y el cambio.",
    },
    steps: {
      staff: [
        DATE_STORE_HEADER.staff,
        { target: FIRST, title: "Totales", description: "Órdenes, venta total y ticket promedio de todo el filtro, no solo de la página.", side: "bottom" },
        { target: SECOND, title: "Lista de órdenes", description: "Busca por número de orden, recibo o cliente y ordena por fecha o total. Toca una orden o «Ver detalle» para abrirla.", side: "top" },
      ],
      vendedor: [
        DATE_STORE_HEADER.vendedor,
        { target: FIRST, title: "Totales", description: "Órdenes, venta total y ticket promedio de tu tienda en el rango.", side: "bottom" },
        { target: SECOND, title: "Lista de órdenes", description: "Busca por número de orden, recibo o cliente y ordena por fecha o total. Toca una orden o «Ver detalle» para abrirla.", side: "top" },
      ],
    },
  },

  "cierre-mes": {
    title: "Cierre del mes",
    icon: CalendarCheck2,
    roles: STAFF_ROLES,
    storeAccess: "all",
    brief: { staff: "El mes contra el anterior y el año pasado, con metas." },
    intro: {
      staff: "Cierre del mes contra el mes anterior y contra el mismo mes del año pasado, con la meta y el alcance de Tráfico de tiendas, Venta mensual y Ticket promedio.",
    },
    steps: {
      staff: [
        headerStep("Cambia de mes con las flechas y exporta el cierre a Excel.").staff,
        { target: FIRST, title: "Tráfico, venta y ticket", description: "Una card por tema: el cierre del mes, su cambio contra el mes anterior y contra el mismo mes del año pasado, y la barra de alcance de la meta.", side: "bottom" },
        { target: SECOND, title: "Resumen del cierre", description: "Las mismas cifras en una tabla, con las columnas de la hoja de cierre del Excel más el mismo mes del año pasado.", side: "top" },
      ],
    },
  },

  // ── Informe semanal ──

  "pizarra-semanal": {
    title: "Pizarra semanal",
    icon: ClipboardPen,
    roles: STAFF_ROLES,
    brief: { staff: "Arma y publica el informe de la semana de cada tienda." },
    intro: {
      staff:
        "Aquí se arma el informe semanal (sábado a viernes) de cada tienda: los números de la semana salen solos, escribes lo que quieras con el editor y, si eres Super admin, traes análisis y gráficas de Xoco IA. Al publicarlo, la tienda lo ve en su Informe semanal.",
    },
    permissions: {
      can: [
        "Elegir la semana y la tienda, y ver el estado de su informe.",
        "Escribir el informe: títulos, listas, pendientes, resaltados y enlaces. Se guarda solo.",
        "Traer respuestas, gráficas y tablas de Xoco IA al informe (solo Super admin).",
        "Publicar el informe a la tienda, publicar cambios o retirarlo.",
        "Dejarle a la tienda un checklist de tareas y ver cuáles ya cumplió (te avisa la campana).",
        "Copiar el informe para pegarlo en un correo o mensaje.",
      ],
      cannot: ["Que la tienda vea el borrador: solo ve lo publicado.", "Ver el informe de una tienda en el panel de otra: cada tienda solo ve el suyo."],
    },
    steps: {
      staff: [
        { target: HEADER, title: "Semana", description: "Cambia de semana con las flechas. La semana va de sábado a viernes.", side: "bottom" },
        { target: '[data-tour="weekly-stores"]', title: "Tiendas", description: "Toca una tienda para armar su informe. Cada una dice si está sin empezar, en borrador o publicada, y arriba ves cuántas te faltan.", side: "bottom" },
        { target: '[data-tour="weekly-kpis"]', title: "Así le fue a la tienda", description: "Venta, clientes y ticket contra la semana pasada y lo más importante en frases cortas. Abre el detalle para ver metas, pagos y productos.", side: "bottom" },
        { target: '[data-tour="weekly-editor"]', title: "El informe", description: "Escribe aquí logros, estrategias y pendientes. Se guarda solo; cuando esté listo, pulsa Publicar.", side: "top" },
        { target: '[data-tour="weekly-checklist"]', title: "Tareas para la tienda", description: "Agrega lo que la tienda debe hacer, con su detalle. La tienda las marca en su informe y te llega el aviso a la campana.", side: "top" },
        { target: '[data-tour="weekly-ai"]', title: "Xoco IA", description: "Pregúntale por la tienda y la semana. Con «Agregar al informe» llevas el texto, la gráfica o la tabla al informe.", side: "left" },
      ],
    },
  },

  "informe-semanal": {
    title: "Informe semanal",
    icon: Inbox,
    roles: ["vendedor"],
    brief: { staff: "El informe de tu tienda, semana por semana.", vendedor: "El informe de tu tienda, semana por semana." },
    intro: {
      staff: "El informe que Admin y Finanzas publican para tu tienda cada semana, con los números de la semana.",
      vendedor: "El informe que Admin y Finanzas publican para tu tienda cada semana: lo que se logró, las estrategias y los números de la semana.",
    },
    permissions: {
      can: ["Ver los informes publicados para tu tienda.", "Ver los números de cada semana tal como estaban al publicarse.", "Marcar las tareas de la semana cuando las cumplas: Admin y Finanzas reciben el aviso.", "Copiar el informe."],
      cannot: ["Ver informes de otras tiendas.", "Cambiar el informe: lo escriben Admin y Finanzas."],
    },
    steps: {
      staff: [],
      vendedor: [
        { target: '[data-tour="weekly-list"]', title: "Semanas", description: "Elige la semana. La más reciente sale primero.", side: "bottom" },
        { target: '[data-tour="weekly-report"]', title: "Tu semana", description: "Primero cómo le fue a tu tienda contra la semana pasada y lo más importante; luego el mensaje del equipo con estrategias y pendientes.", side: "top" },
      ],
    },
  },

  // ── Administración (solo Admin) ──

  "admin-inicio": {
    title: "Administración",
    icon: Settings,
    roles: ["admin"],
    brief: { staff: "Configuración exclusiva del Admin." },
    intro: {
      staff:
        "Desde aquí administras la conexión con Odoo, las llaves de API para otros sistemas, las cuentas del panel, los permisos de cada rol y la visibilidad de Inventario por tienda.",
    },
    permissions: {
      can: [
        "Entrar a cada configuración desde su tarjeta.",
        "Cambiar la conexión con Odoo, las cuentas y los permisos de todo el panel.",
      ],
      cannot: ["Delegar esta sección: Finanzas y Vendedor no la ven."],
    },
    steps: {
      staff: [
        { target: '[data-tour="admin-sections"]', title: "Configuraciones", description: "Cada tarjeta lleva a una configuración: Odoo, Llaves de API, Usuarios, Permisos e Inventario por tienda.", side: "top" },
      ],
    },
  },

  "admin-odoo": {
    title: "Integración con Odoo",
    icon: KeyRound,
    roles: ["admin"],
    brief: { staff: "API key activa e historial de keys." },
    intro: {
      staff:
        "Odoo es la fuente de las ventas del panel. Aquí ves el estado de la API key, la rotas cuando vence o cambia y revisas el historial de keys anteriores; sin una key vigente el panel no puede traer datos.",
    },
    permissions: {
      can: ["Ver el estado de la API key: enmascarada, uid, duración y fecha de expiración.", "Agregar o rotar la API key: la anterior queda en el historial.", "Revisar el historial de keys y quién las registró."],
      cannot: ["Ver una key completa: siempre se muestra enmascarada."],
    },
    steps: {
      staff: [
        { target: HEADER, title: "Agregar API key", description: "Abre un formulario con la key nueva, el uid de Odoo y los días que dura. La anterior queda en el historial.", side: "bottom" },
        { target: FIRST, title: "Estado actual", description: "La key enmascarada, el uid de Odoo, la duración y cuándo expira. Si ya venció se marca como vencida.", side: "bottom" },
        { target: SECOND, title: "Historial de API keys", description: "Todas las keys registradas, con fecha, quién las agregó y su estado: activa, vencida o reemplazada.", side: "top" },
      ],
    },
  },

  // ── Xoco IA ──

  "voz-en-vivo": {
    title: "Voz en vivo",
    icon: AudioLines,
    roles: ["admin"],
    brief: { staff: "Habla con Xoco, el agente de IA, como en una llamada." },
    intro: {
      staff:
        "Habla con Xoco como en una llamada: consulta todo el panel y Odoo, te responde en voz y deja escrito lo importante (tablas, gráficas y notas) para copiarlo. Cada llamada se guarda y solo tú la puedes ver.",
    },
    permissions: {
      can: [
        "Preguntarle por ventas, metas, inventario, tiendas o cualquier dato de Odoo, y interrumpirlo cuando quieras.",
        "Copiar lo que te deja en pantalla, una respuesta o toda la conversación; las tablas también en Excel y PDF.",
        "Volver a abrir tus llamadas, buscar en lo que se dijo y borrarlas.",
      ],
      cannot: [
        "Ver las llamadas de otra persona: cada quien solo ve las suyas.",
        "Cambiar datos: Xoco solo consulta.",
        "Llamadas de más de 10 minutos: se corta sola, y también tras un rato en silencio.",
      ],
    },
    steps: {
      staff: [
        { target: '[data-tour="voice-stage"]', title: "La llamada", description: "Toca «Hablar con Xoco» y permite el micrófono. Xoco te saluda; la esfera se mueve con la voz y abajo ves los subtítulos.", side: "right" },
        { target: '[data-tour="voice-feed"]', title: "Conversación", description: "Aquí queda lo que digas y lo que responda Xoco, con las tablas, gráficas y notas que te deje para copiar.", side: "left" },
        { target: '[data-tour="voice-history"]', title: "Tus llamadas", description: "Cada llamada se guarda sola. Ábrela de nuevo, busca en lo que se dijo o bórrala.", side: "bottom" },
      ],
    },
  },

  "admin-llaves-api": {
    title: "Llaves de API",
    icon: KeySquare,
    roles: ["admin"],
    brief: { staff: "Acceso a la API para otros sistemas de la empresa." },
    intro: {
      staff:
        "Una llave de API deja que otro sistema de la empresa, como el ERP, consulte y opere esta API sin iniciar sesión. Tiene acceso total: actúa como el Admin que la creó y deja de servir si se revoca, vence o esa cuenta deja de ser Admin.",
    },
    permissions: {
      can: [
        "Generar una llave con un nombre y, si quieres, una duración en días.",
        "Copiar la llave completa y la URL de la API justo al generarla.",
        "Ver cuándo se usó cada llave por última vez y revocarla.",
      ],
      cannot: ["Volver a ver una llave completa: solo se muestra al generarla.", "Reactivar una llave revocada: se genera otra."],
    },
    steps: {
      staff: [
        { target: HEADER, title: "Generar llave", description: "Pide un nombre y una duración opcional. Al terminar muestra la llave completa una sola vez, con la URL de la API.", side: "bottom" },
        { target: FIRST, title: "Acceso total", description: "La llave tiene tus mismos permisos de Admin. Úsala solo en sistemas de la empresa.", side: "bottom" },
        { target: SECOND, title: "Llaves generadas", description: "Cada llave enmascarada con su estado, quién la creó, cuándo vence, su último uso y el botón para revocarla.", side: "top" },
      ],
    },
  },

  "admin-usuarios": {
    title: "Usuarios",
    icon: Users,
    roles: ["admin"],
    brief: { staff: "Quién tiene acceso al panel." },
    intro: {
      staff: "Crea cuentas, asigna su rol y actívalas o desactívalas. No hay registro público: toda cuenta se crea desde aquí.",
    },
    permissions: {
      can: [
        "Agregar usuarios y asignarles rol (Admin, Finanzas o Vendedor).",
        "Editar el rol de una cuenta y cambiar su contraseña.",
        "Activar o desactivar el acceso de una cuenta.",
      ],
      cannot: ["Desactivar tu propia cuenta."],
    },
    steps: {
      staff: [
        { target: HEADER, title: "Agregar usuario", description: "Crea una cuenta nueva con su correo, contraseña y rol. Un Vendedor queda atado a su tienda.", side: "bottom" },
        { target: FIRST, title: "Cuentas existentes", description: "Cada cuenta con su rol y estado. Edita, cambia la contraseña o usa el interruptor para activar o desactivar el acceso.", side: "top" },
      ],
    },
  },

  "admin-permisos": {
    title: "Permisos",
    icon: ShieldCheck,
    roles: ["admin"],
    brief: { staff: "Qué secciones ve cada rol." },
    intro: {
      staff: "Habilita o deshabilita, por rol, qué módulos del dashboard ve cada quien. El cambio aplica de inmediato en el menú y en la API.",
    },
    permissions: {
      can: ["Elegir un rol y dar o quitar el acceso a cada sección.", "Ver una vista previa de la sección antes de cambiarla.", "Ver qué secciones comparten el mismo dato en el servidor."],
      cannot: ["Dar a un rol más de lo que le permite su techo original: solo se puede quitar, no ampliar."],
    },
    steps: {
      staff: [
        { target: HEADER, title: "Elige el rol", description: "Cada rol tiene su propia lista. Cambia de rol con el selector.", side: "bottom" },
        { target: FIRST, title: "Resumen y filtro", description: "Cuántas secciones ve el rol. Filtra para ver solo las que tiene o las que están ocultas.", side: "bottom" },
        { target: '[data-tour="perm-list"]', title: "Secciones del rol", description: "Agrupadas como el menú. Haz clic en una para ver su vista previa; el interruptor da o quita el acceso y pide confirmación.", side: "right" },
        { target: '[data-tour="perm-detail"]', title: "Vista previa", description: "Qué es la sección, qué ve el rol, quién más la ve y un botón para darla o quitarla. También puedes abrir la pantalla real.", side: "left" },
      ],
    },
  },

  "admin-diseno": {
    title: "Sistema de diseño",
    icon: Palette,
    roles: ["admin"],
    brief: { staff: "Botones, badges, cards y tablas del panel." },
    intro: {
      staff: "Catálogo en vivo de los componentes del panel, con ejemplos. Todo componente nuevo se agrega aquí.",
    },
    permissions: {
      can: ["Ver cada componente con su ejemplo."],
      cannot: ["Cambiar el diseño desde aquí: se cambia en el código (carpeta design-system)."],
    },
    steps: {
      staff: [
        { target: FIRST, title: "Botones", description: "Primary, secondary, outline, destructive y agregar: cuándo usar cada uno.", side: "top" },
        { target: SECOND, title: "Badges", description: "Estados, roles y tonos de información.", side: "top" },
      ],
    },
  },
};

// ── Resolución por rol ────────────────────────────────────────────────────

const isStaff = (role: GuideRole) => role === "admin" || role === "finanzas";

function pick<T>(role: GuideRole, value: { staff: T; vendedor?: T }): T {
  return role === "vendedor" ? (value.vendedor ?? value.staff) : value.staff;
}

/** Frase corta de la card de encabezado según el rol. */
export function briefFor(page: ReportPageKey, role: GuideRole): string {
  return pick(role, REPORT_GUIDES[page].brief);
}

/** ¿El rol puede abrir esta pantalla? Si no, no se le muestra guía. */
export function canOpen(page: ReportPageKey, role: GuideRole): boolean {
  return REPORT_GUIDES[page].roles.includes(role);
}

/** Pasos del tour del rol: bienvenida con la descripción de la pantalla y los
 * pasos de la pantalla (los que solo existen en la vista del Vendedor ya
 * vienen resueltos). */
export function tourStepsFor(page: ReportPageKey, role: GuideRole): TourStep[] {
  const guide = REPORT_GUIDES[page];
  return [{ title: guide.title, description: pick(role, guide.intro) }, ...pick(role, guide.steps)];
}

/** Lo que el rol puede y no puede hacer en la pantalla. */
export function permissionsFor(page: ReportPageKey, role: GuideRole): { can: string[]; cannot: string[] } {
  const guide = REPORT_GUIDES[page];
  if (guide.permissions) return guide.permissions;
  const extraCan = (isStaff(role) ? guide.extraCan?.staff : guide.extraCan?.vendedor) ?? [];
  const extraCannot = (isStaff(role) ? guide.extraCannot?.staff : guide.extraCannot?.vendedor) ?? [];

  if (role === "vendedor") {
    return {
      can: ["Ver los datos de tu tienda.", ...extraCan, "Exportar lo que ves a Excel."],
      cannot: ["Ver otras tiendas: tu tienda queda fija.", ...extraCannot, "Ver secciones que el Admin no te haya habilitado."],
    };
  }
  const storeCan =
    guide.storeAccess === "none"
      ? []
      : guide.storeAccess === "all"
        ? ["Ver todas las tiendas a la vez."]
        : ["Elegir una tienda o ver todas."];
  const can = [...storeCan, ...extraCan, "Exportar lo que ves a Excel."];
  if (role === "admin") {
    return { can: [...can, "Decidir qué roles ven esta sección (Administración → Permisos)."], cannot: extraCannot };
  }
  return { can, cannot: ["Cambiar qué roles ven cada sección: lo decide el Admin.", ...extraCannot] };
}

