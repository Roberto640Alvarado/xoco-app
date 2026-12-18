"use client";

import { useState, type ReactNode } from "react";
import { ClipboardCheck, DollarSign, Eye, Receipt, Target, Loader2, MousePointerClick, Package, PackagePlus, Plus, Save, Send, Trash2, Warehouse } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChangeIndicator } from "@/design-system/components/change-indicator";
import { ChocolateBreak } from "@/design-system/components/chocolate-break";
import { ChocolateBarLoader } from "@/design-system/components/chocolate-bar-loader";
import { ChocolateLoader } from "@/design-system/components/chocolate-loader";
import { DataTable, type DataTableColumn } from "@/design-system/components/data-table";
import { ComparisonStat } from "@/design-system/components/comparison-stat";
import { InfoBadge, type InfoBadgeTone } from "@/design-system/components/info-badge";
import { SegmentedControl } from "@/design-system/components/segmented-control";
import { DateTimePicker, toLocalDateTime } from "@/design-system/components/date-time-picker";
import { QuantityStepper } from "@/design-system/components/quantity-stepper";
import { ProductPicker, type ProductPickerItem } from "@/design-system/components/product-picker";
import { ProductFilterSelect } from "@/design-system/components/product-filter-select";
import { ProgressSteps } from "@/design-system/components/progress-steps";
import { DeliveryTruck } from "@/design-system/components/delivery-truck";
import { HelpSteps } from "@/design-system/components/help-steps";
import { PreviewSheet } from "@/design-system/components/preview-sheet";
import { SuccessCelebration } from "@/design-system/components/success-celebration";
import { Input } from "@/components/ui/input";
import { Panel } from "@/design-system/components/panel";
import { NoticeCard } from "@/design-system/components/notice-card";
import { SectionCard } from "@/design-system/components/section-card";
import { TourGuideCard } from "@/design-system/components/tour-guide-card";
import { TourGuideActions } from "@/design-system/components/tour-guide-actions";
import { KpiCard } from "@/design-system/components/kpi-card";
import { ValueBox } from "@/design-system/components/value-box";
import { AiChartView } from "@/design-system/components/ai-chart-view";
import { AiTableView } from "@/design-system/components/ai-table-view";
import { CopyButton } from "@/design-system/components/copy-button";
import { GoalProgress } from "@/design-system/components/goal-progress";
import { TrendStat } from "@/design-system/components/trend-stat";
import { DayComparisonList } from "@/design-system/components/day-comparison-list";
import { DayComparisonChart } from "@/design-system/components/day-comparison-chart";
import { SplitBar } from "@/design-system/components/split-bar";
import { RankedBarList } from "@/design-system/components/ranked-bar-list";
import { InsightList } from "@/design-system/components/insight-list";
import { CheckAll, CheckSection } from "@/design-system/components/check-card";
import { ReportHeader } from "@/features/page-guide/components/report-header";
import { InfoHint } from "@/features/inventory-guide/components/info-hint";
import { ChecklistBlockCard } from "@/features/store-checklists/components/checklist-block-card";
import { SortableHandle, SortableList } from "@/design-system/components/sortable-list";
import type { ChecklistDayBlock, ChecklistStatus } from "@/features/store-checklists/types/store-checklists.types";

// Catálogo vivo del sistema de diseño del panel (ver design-system/README.md).
// Todo componente o patrón visual nuevo se agrega acá con un ejemplo. Los
// datos de las tablas son de muestra: no salen de la API.

function Section({ id, title, description, children }: { id: string; title: string; description: string; children: ReactNode }) {
  return (
    <section id={id} className="mt-6 flex flex-col gap-4">
      <div>
        <h2 className="text-xl font-semibold text-foreground">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      {children}
    </section>
  );
}

function Specimen({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-border bg-card p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </div>
  );
}

// ── Datos de muestra ──────────────────────────────────────────────────────

interface DemoMovement {
  id: number;
  date: string;
  store: string;
  product: string;
  reason: "Merma" | "Regalía" | "Degustación" | "Entrada";
  quantity: number;
  status: "Pendiente" | "En camino" | "Recibido" | "Confirmado" | "Rechazado";
}

const DEMO_MOVEMENTS: DemoMovement[] = [
  { id: 1, date: "11/10/2026 09:12", store: "Tienda Ramblas", product: "Chocolate oscuro 70% barra", reason: "Merma", quantity: 3, status: "Pendiente" },
  { id: 2, date: "10/10/2026 16:40", store: "Tienda Ramblas", product: "Trufas surtidas caja 12", reason: "Entrada", quantity: 24, status: "En camino" },
  { id: 3, date: "10/10/2026 11:05", store: "Tienda Centro", product: "Bombones de licor", reason: "Regalía", quantity: 2, status: "Confirmado" },
  { id: 4, date: "09/10/2026 18:22", store: "Tienda Centro", product: "Chocolate caliente 250 g", reason: "Entrada", quantity: 40, status: "Recibido" },
  { id: 5, date: "09/10/2026 10:30", store: "Tienda Ramblas", product: "Barra de leche 40%", reason: "Degustación", quantity: 5, status: "Rechazado" },
  { id: 6, date: "08/10/2026 15:18", store: "Tienda Centro", product: "Nibs de cacao 100 g", reason: "Merma", quantity: 1, status: "Confirmado" },
  { id: 7, date: "08/10/2026 09:02", store: "Tienda Ramblas", product: "Trufas surtidas caja 12", reason: "Regalía", quantity: 4, status: "Confirmado" },
  { id: 8, date: "07/10/2026 17:45", store: "Tienda Centro", product: "Chocolate oscuro 70% barra", reason: "Entrada", quantity: 60, status: "Confirmado" },
  { id: 9, date: "07/10/2026 12:10", store: "Tienda Ramblas", product: "Bombones de licor", reason: "Degustación", quantity: 6, status: "Pendiente" },
  { id: 10, date: "06/10/2026 14:00", store: "Tienda Centro", product: "Barra de leche 40%", reason: "Merma", quantity: 2, status: "Confirmado" },
  { id: 11, date: "06/10/2026 09:30", store: "Tienda Ramblas", product: "Nibs de cacao 100 g", reason: "Entrada", quantity: 30, status: "Confirmado" },
  { id: 12, date: "05/10/2026 16:25", store: "Tienda Centro", product: "Chocolate caliente 250 g", reason: "Regalía", quantity: 1, status: "Confirmado" },
];

const STATUS_TONE: Record<DemoMovement["status"], InfoBadgeTone> = {
  Pendiente: "warning",
  "En camino": "violet",
  Recibido: "info",
  Confirmado: "success",
  Rechazado: "danger",
};

interface DemoCount {
  id: number;
  product: string;
  unit: "Kg" | "Unidad";
  estimated: number | null;
}

const DEMO_COUNTS: DemoCount[] = [
  { id: 1, product: "Chocolate oscuro 70% barra", unit: "Unidad", estimated: 48 },
  { id: 2, product: "Nibs de cacao 100 g", unit: "Unidad", estimated: 12 },
  { id: 3, product: "Cobertura de chocolate", unit: "Kg", estimated: 7.5 },
  { id: 4, product: "Trufas surtidas caja 12", unit: "Unidad", estimated: null },
];

// ── Secciones ─────────────────────────────────────────────────────────────

function ButtonsSection() {
  const [saving, setSaving] = useState(false);
  return (
    <Section
      id="botones"
      title="Botones"
      description="Un solo botón primario por pantalla (la acción principal). El resto, secundario u outline."
    >
      <div className="grid gap-3 md:grid-cols-2">
        <Specimen label="Primary: la acción principal">
          <Button>Guardar cambios</Button>
          <Button disabled>Deshabilitado</Button>
        </Specimen>
        <Specimen label="Agregar: primary + ícono Plus + verbo en infinitivo">
          <Button>
            <Plus aria-hidden="true" />
            Registrar movimiento
          </Button>
          <Button>
            <PackagePlus aria-hidden="true" />
            Solicitar stock
          </Button>
        </Specimen>
        <Specimen label="Secondary: apoyo, no compite con la acción principal">
          <Button variant="secondary">Iniciar tour</Button>
          <Button variant="secondary" size="sm">
            Ver detalle
          </Button>
        </Specimen>
        <Specimen label="Outline: acciones neutrales (filtros, exportar, links)">
          <Button variant="outline">Exportar</Button>
          <Button variant="outline" size="sm">
            <Eye aria-hidden="true" />
            Ver detalle
          </Button>
        </Specimen>
        <Specimen label="Destructive: rechazar, eliminar, ocultar">
          <Button variant="destructive">
            <Trash2 aria-hidden="true" />
            Eliminar
          </Button>
          <Button variant="destructive" size="sm">
            Rechazar
          </Button>
        </Specimen>
        <Specimen label="Ghost y link: acciones de bajo énfasis">
          <Button variant="ghost">Cancelar</Button>
          <Button variant="link">Más información</Button>
        </Specimen>
        <Specimen label="Estado de carga">
          <Button
            onClick={() => {
              setSaving(true);
              setTimeout(() => setSaving(false), 1500);
            }}
            disabled={saving}
          >
            {saving ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Save aria-hidden="true" />}
            {saving ? "Guardando..." : "Guardar"}
          </Button>
        </Specimen>
        <Specimen label="Tamaños: lg, default, sm, xs, icon">
          <Button size="lg">Grande</Button>
          <Button>Normal</Button>
          <Button size="sm">Chico</Button>
          <Button size="xs">Mini</Button>
          <Button size="icon" variant="outline" aria-label="Ejemplo de ícono">
            <Plus aria-hidden="true" />
          </Button>
        </Specimen>
      </div>
    </Section>
  );
}

function BadgesSection() {
  return (
    <Section
      id="badges"
      title="Badges de información"
      description="Pastillas cortas para estados (con punto), roles y avisos (con ícono). Los tonos significan lo mismo en todo el panel."
    >
      <div className="grid gap-3 md:grid-cols-2">
        <Specimen label="Estados (dot)">
          {(Object.keys(STATUS_TONE) as DemoMovement["status"][]).map((status) => (
            <InfoBadge key={status} tone={STATUS_TONE[status]} dot>
              {status}
            </InfoBadge>
          ))}
        </Specimen>
        <Specimen label="Roles (tamaño sm)">
          <InfoBadge tone="success" size="sm">
            Planta
          </InfoBadge>
          <InfoBadge tone="violet" size="sm">
            Admin
          </InfoBadge>
          <InfoBadge tone="info" size="sm">
            Finanzas
          </InfoBadge>
          <InfoBadge tone="warning" size="sm">
            Vendedor
          </InfoBadge>
        </Specimen>
        <Specimen label="Tonos">
          <InfoBadge tone="neutral">Neutral</InfoBadge>
          <InfoBadge tone="info">Info</InfoBadge>
          <InfoBadge tone="success">Éxito</InfoBadge>
          <InfoBadge tone="warning">Atención</InfoBadge>
          <InfoBadge tone="danger">Error</InfoBadge>
          <InfoBadge tone="violet">En tránsito</InfoBadge>
        </Specimen>
        <Specimen label="ProgressSteps: avance de un proceso (hecho, actual, pendiente)">
          <div className="w-full max-w-md">
            <ProgressSteps
              steps={[
                { key: "a", label: "Solicitada" },
                { key: "b", label: "En preparación" },
                { key: "c", label: "En camino" },
                { key: "d", label: "Recibida" },
              ]}
              currentIndex={2}
            />
          </div>
        </Specimen>
        <Specimen label="ProgressSteps: compacto y cancelado">
          <div className="flex w-full max-w-md flex-col gap-3">
            <ProgressSteps
              compact
              steps={[
                { key: "a", label: "Solicitada" },
                { key: "b", label: "En preparación" },
                { key: "c", label: "En camino" },
                { key: "d", label: "Recibida" },
              ]}
              currentIndex={1}
            />
            <ProgressSteps
              compact
              failed
              steps={[
                { key: "a", label: "Solicitada" },
                { key: "b", label: "En preparación" },
                { key: "c", label: "En camino" },
                { key: "d", label: "Recibida" },
              ]}
              currentIndex={1}
            />
          </div>
        </Specimen>
        <Specimen label="ChangeIndicator: cambio entre dos períodos">
          <ChangeIndicator diff={12} pct={0.153} />
          <ChangeIndicator diff={-4} pct={-0.08} />
          <ChangeIndicator diff={0} pct={0} />
          <ChangeIndicator diff={5} pct={null} />
        </Specimen>
      </div>
    </Section>
  );
}

function ComparisonSection() {
  const [metric, setMetric] = useState<"quantity" | "revenue">("quantity");
  return (
    <Section
      id="comparacion"
      title="Comparación de períodos"
      description="Números de un período contra otro: el valor principal en grande, el cambio en una pastilla y el valor comparado debajo."
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <ComparisonStat icon={Package} label="Unidades vendidas" value="1,284" compareValue="1,120" valueLabel="Octubre 2026 (al 20)" compareLabel="Septiembre 2026" change={{ diff: 164, pct: 0.146 }} />
        <ComparisonStat icon={DollarSign} label="Ingresos" value="$2,410.50" compareValue="$2,655.00" valueLabel="Octubre 2026 (al 20)" compareLabel="Septiembre 2026" change={{ diff: -244.5, pct: -0.092 }} />
      </div>
      <QuantitySpecimen />
      <DateTimeSpecimen />
      <Specimen label="SegmentedControl: 2-3 opciones excluyentes">
        <SegmentedControl
          ariaLabel="Medir por"
          options={[
            { value: "quantity", label: "Unidades" },
            { value: "revenue", label: "Ingresos" },
          ]}
          value={metric}
          onChange={setMetric}
        />
      </Specimen>
    </Section>
  );
}

function DateTimeSpecimen() {
  const [value, setValue] = useState(() => toLocalDateTime(new Date()));
  return (
    <Specimen label="DateTimePicker: fecha y hora (hasta 7 días atrás, nada en el futuro)">
      <DateTimePicker value={value} onChange={setValue} min={new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)} />
    </Specimen>
  );
}

function QuantitySpecimen() {
  const [pieces, setPieces] = useState<number | null>(12);
  const [kilos, setKilos] = useState<number | null>(null);
  return (
    <>
      <Specimen label="QuantityStepper: piezas">
        <QuantityStepper value={pieces} onChange={setPieces} ariaLabel="Cantidad de ejemplo" />
      </Specimen>
      <Specimen label="QuantityStepper: kg, sin responder (null)">
        <QuantityStepper value={kilos} onChange={setKilos} step={0.5} suffix="kg" ariaLabel="Kilos de ejemplo" />
      </Specimen>
      <ProductPickerSpecimen />
      <ProductFilterSpecimen />
    </>
  );
}

const DEMO_PRODUCTS: ProductPickerItem[] = [
  { id: 1, name: "Bombón de maracuyá", category: "Bombones", detail: "Hay 24 u" },
  { id: 2, name: "Bombón de café", category: "Bombones", detail: "Hay 18 u" },
  { id: 3, name: "Bombón de coco", category: "Bombones", detail: "Sin contar" },
  { id: 4, name: "Brownie clásico", category: "Brownies", detail: "Hay 9 u" },
  { id: 5, name: "Brownie con nuez", category: "Brownies", detail: "Hay 4 u" },
  { id: 6, name: "Chocolate 70% cacao", category: "Tabletas", detail: "Hay 1.25 kg" },
  { id: 7, name: "Chocolate caliente", category: "Bebidas", detail: "Receta" },
];

function ProductPickerSpecimen() {
  const [productId, setProductId] = useState<number | undefined>(undefined);
  return (
    <Specimen label="ProductPicker: buscador + filtro por categoría (Registrar movimiento)">
      <ProductPicker items={DEMO_PRODUCTS} value={productId} onChange={setProductId} ariaLabel="Producto de ejemplo" className="max-w-md" />
    </Specimen>
  );
}

function ProductFilterSpecimen() {
  const [productId, setProductId] = useState<number | undefined>(undefined);
  return (
    <Specimen label="ProductFilterSelect: filtro por producto con nombres largos (Inventario › Registro)">
      <ProductFilterSelect options={DEMO_PRODUCTS} value={productId} onChange={setProductId} />
    </Specimen>
  );
}

function CardsSection() {
  const [tourClicks, setTourClicks] = useState(0);
  return (
    <Section
      id="cards"
      title="Cards"
      description="Encabezado de pantalla, tour guiado y avisos. Siempre breves: una frase, sin guiones largos, y los botones a la vista."
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Tour guiado (botón secundario)</p>
          <TourGuideCard
            badge={
              <InfoBadge tone="warning" size="sm">
                Vendedor
              </InfoBadge>
            }
            onStart={() => setTourClicks((current) => current + 1)}
            onInfo={() => setTourClicks((current) => current + 1)}
            infoLabel="Cómo funciona Inventario"
            showNewDot
          />
          <p className="text-xs text-muted-foreground">Clics de prueba: {tourClicks}</p>
        </div>

        <div className="flex flex-col gap-1.5">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Tour guiado compacto: íconos al final de los controles</p>
          <SectionCard icon={Eye} title="Visitas" description="Visitas (órdenes) por día.">
            <Button variant="outline">Filtro de ejemplo</Button>
            <TourGuideActions
              onStart={() => setTourClicks((current) => current + 1)}
              onInfo={() => setTourClicks((current) => current + 1)}
              infoLabel="Cómo funciona Visitas"
              showNewDot
            />
          </SectionCard>
        </div>

        <div className="flex flex-col gap-1.5">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">KpiCard: indicador con línea de contexto</p>
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            <KpiCard label="Visitas totales" icon={Eye} value="3,122" footnote="29 días con ventas" />
            <KpiCard label="Meta" icon={Target} value="905" footnote="+17% contra los 7 días anteriores" tone="up" />
            <KpiCard label="Bajando" icon={Receipt} value="67" footnote="−8% contra los 7 días anteriores" tone="down" />
            <KpiCard label="Cargando" icon={DollarSign} value="" isLoading />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">SectionCard: título, frase y botones</p>
          <SectionCard icon={Warehouse} title="Movimientos" description="Reporta mermas, regalías y degustaciones.">
            <Button variant="outline">Pendientes de todas las tiendas</Button>
            <Button>
              <Plus aria-hidden="true" />
              Registrar movimiento
            </Button>
          </SectionCard>
        </div>

        <div className="flex flex-col gap-1.5">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">SectionCard controlsOnly: varios controles en una sola línea, sin título</p>
          <SectionCard controlsOnly>
            <Input type="text" placeholder="Rango de fechas" className="w-full sm:w-[220px]" readOnly />
            <Input type="text" placeholder="Todos los productos" className="w-full sm:w-[220px]" readOnly />
            <Button variant="outline" size="sm">
              Exportar
            </Button>
          </SectionCard>
        </div>

        <div className="flex flex-col gap-1.5">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Panel: la card de contenido (formularios, listas y tablas)</p>
          <Panel
            icon={Warehouse}
            title="Estado actual"
            description="Una frase corta que explica el contenido."
            badge={
              <InfoBadge tone="success" size="sm" dot>
                Vigente
              </InfoBadge>
            }
            action={
              <Button variant="outline" size="sm">
                Acción
              </Button>
            }
          >
            <p className="text-sm text-foreground">El cuerpo lleva el contenido. Con flush, las listas y tablas llegan al borde.</p>
          </Panel>
        </div>

        <div className="flex flex-col gap-1.5">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">ChocolateLoader: animación de carga (sm, md y lg)</p>
          <div className="flex flex-wrap items-end justify-around gap-6 rounded-2xl border border-border bg-card p-6">
            <ChocolateLoader size="sm" label="Pequeño" />
            <ChocolateLoader size="md" label="Mediano" />
            <ChocolateLoader size="lg" label="Cargando..." />
          </div>
          <p className="mt-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">ChocolateBarLoader: tableta de Xocolatísimo con su envoltura de mazorcas (Iniciando sesión y cargas)</p>
          <div className="flex justify-center py-2">
            <ChocolateBarLoader className="w-32" />
          </div>
          <p className="mt-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">ChocolateBreak: tableta que se parte</p>
          <div className="flex justify-center rounded-2xl border border-border bg-card p-6">
            <ChocolateBreak className="w-48" />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">NoticeCard: info, éxito y atención</p>
          <NoticeCard
            tone="warning"
            icon={Warehouse}
            title="Aún oculto para los Vendedores"
            description="Carga el stock de cada tienda antes de habilitarla."
            action={
              <Button variant="outline" size="sm">
                Habilitar tiendas
              </Button>
            }
          />
          <NoticeCard tone="success" icon={Warehouse} title="Visible en 2 de 5 tiendas" description="Solo el Admin habilita tiendas." />
          <NoticeCard tone="info" icon={Warehouse} title="Carga el stock primero" description="Ocultarla no borra nada." />
        </div>
      </div>
    </Section>
  );
}

function TablesSection() {
  const [selected, setSelected] = useState<DemoMovement | null>(null);

  const movementColumns: DataTableColumn<DemoMovement>[] = [
    { id: "date", header: "Fecha", label: "Fecha", cell: (row) => <span className="text-muted-foreground">{row.date}</span>, accessor: (row) => row.date, filter: "text", nowrap: true },
    { id: "store", header: "Tienda", label: "Tienda", cell: (row) => <span className="font-medium">{row.store}</span>, accessor: (row) => row.store, filter: "select" },
    { id: "product", header: "Producto", label: "Producto", cell: (row) => row.product, accessor: (row) => row.product, filter: "text", mobile: "title" },
    { id: "reason", header: "Motivo", label: "Motivo", cell: (row) => row.reason, accessor: (row) => row.reason, filter: "select", nowrap: true },
    { id: "quantity", header: "Cantidad", label: "Cantidad", cell: (row) => <span className="tabular-nums">{row.quantity}</span>, align: "right", nowrap: true },
    {
      id: "status",
      header: (
        <span className="inline-flex items-center gap-1">
          Estado
          <InfoHint topic="estados-movimiento" />
        </span>
      ),
      label: "Estado",
      cell: (row) => (
        <InfoBadge tone={STATUS_TONE[row.status]} dot>
          {row.status}
        </InfoBadge>
      ),
      accessor: (row) => row.status,
      filter: "select",
      nowrap: true,
    },
    {
      id: "detail",
      header: "Detalle",
      label: "Detalle",
      cell: (row) => (
        <Button type="button" size="sm" variant={row.status === "Pendiente" ? "default" : "outline"} onClick={() => setSelected(row)}>
          {row.status === "Pendiente" ? "Gestionar" : "Ver detalle"}
        </Button>
      ),
      align: "right",
      nowrap: true,
      mobile: "footer",
    },
  ];

  const countColumns: DataTableColumn<DemoCount>[] = [
    { id: "index", header: "#", label: "#", cell: (_row, index) => <span className="text-muted-foreground">{index + 1}</span>, className: "w-10", nowrap: true, mobile: "hidden" },
    { id: "product", header: "Producto", label: "Producto", cell: (row) => row.product, accessor: (row) => row.product, filter: "text", mobile: "title" },
    { id: "unit", header: "Unidad", label: "Unidad", cell: (row) => <span className="text-muted-foreground">{row.unit}</span>, accessor: (row) => row.unit, filter: "select" },
    {
      id: "estimated",
      header: (
        <span className="inline-flex items-center justify-end gap-1">
          Existencia estimada
          <InfoHint topic="existencia-estimada" />
        </span>
      ),
      label: "Existencia estimada",
      cell: (row) => (
        <div className="flex items-center justify-end gap-1.5">
          <ValueBox value={row.estimated != null ? String(row.estimated) : null} />
          <span className="text-xs text-muted-foreground">{row.unit === "Kg" ? "Kg" : "u"}</span>
        </div>
      ),
      align: "right",
    },
    {
      id: "count",
      header: "Inventario nuevo",
      label: "Inventario nuevo",
      cell: (row) => (
        <div className="flex items-center justify-end gap-1.5">
          <Input
            type="number"
            min={0}
            placeholder="Sin contar"
            aria-label={`Inventario nuevo de ${row.product}`}
            className="w-24 border-foreground/30 bg-background text-right tabular-nums"
          />
          <span className="text-xs text-muted-foreground">{row.unit === "Kg" ? "Kg" : "u"}</span>
        </div>
      ),
      align: "right",
    },
  ];

  return (
    <Section
      id="tablas"
      title="Tablas"
      description="Todas las tablas de Inventario usan DataTable: encabezado fijo, ícono de filtro por columna, pie con resultados, filas por página (10, 25, 50, 100) y wrap. En móvil se vuelven tarjetas."
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Tabla estándar (Solicitudes, Movimientos): fila clicable y columna Detalle
          </p>
          <DataTable
            columns={movementColumns}
            rows={DEMO_MOVEMENTS}
            getRowKey={(row) => row.id}
            itemLabel={{ singular: "movimiento", plural: "movimientos" }}
            onRowClick={setSelected}
            defaultPageSize={10}
          />
          <p className="text-xs text-muted-foreground">
            {selected ? `Fila seleccionada: ${selected.product} (${selected.status}).` : "Pulsa una fila para ver cómo se comporta."}
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Tabla de captura (Conteo): caja de solo lectura + input editable
          </p>
          <DataTable
            columns={countColumns}
            rows={DEMO_COUNTS}
            getRowKey={(row) => row.id}
            itemLabel={{ singular: "producto", plural: "productos" }}
          />
        </div>
      </div>
    </Section>
  );
}

function GuidedFormsSection() {
  const [step, setStep] = useState(1);
  const [truckKey, setTruckKey] = useState(0);
  const [celebrateKey, setCelebrateKey] = useState(0);
  const [qty, setQty] = useState<number | null>(6);
  return (
    <Section
      id="formularios-guiados"
      title="Formularios guiados"
      description="Para tienda y planta: pasos grandes, vista previa en vivo y animaciones de envío."
    >
      <Specimen label="HelpSteps: qué hago ahora">
        <div className="flex w-full flex-col gap-2">
          <HelpSteps
            currentIndex={step}
            steps={[
              { icon: MousePointerClick, title: "Elige", text: "Toca “Agregar” en cada producto." },
              { icon: ClipboardCheck, title: "Revisa", text: "Mira la vista previa." },
              { icon: Send, title: "Envía", text: "Pulsa “Enviar a planta”." },
            ]}
          />
          <Button type="button" size="sm" variant="outline" className="self-start" onClick={() => setStep((current) => (current + 1) % 3)}>
            Siguiente paso
          </Button>
        </div>
      </Specimen>
      <div className="grid gap-4 lg:grid-cols-2">
        <Specimen label="PreviewSheet + QuantityStepper lg">
          <PreviewSheet title="Así va tu pedido" subtitle="Tienda Ramblas · hoy" className="w-full" footer={<p className="text-sm font-medium">1 producto</p>}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium">Brownie</span>
              <QuantityStepper value={qty} onChange={setQty} size="lg" ariaLabel="Cantidad de Brownie" />
            </div>
          </PreviewSheet>
        </Specimen>
        <div className="flex flex-col gap-4">
          <Specimen label="DeliveryTruck: road (en camino) y depart (al despachar)">
            <div className="flex w-full flex-col gap-3">
              <DeliveryTruck size="sm" />
              <DeliveryTruck key={truckKey} mode="depart" size="md" label="Despachado" />
              <Button type="button" size="sm" variant="outline" className="self-start" onClick={() => setTruckKey((current) => current + 1)}>
                Repetir salida
              </Button>
            </div>
          </Specimen>
          <Specimen label="SuccessCelebration">
            <div className="flex w-full flex-col items-center">
              <SuccessCelebration key={celebrateKey} title="¡Pedido enviado!" description="Planta ya lo puede ver." className="py-4" />
              <Button type="button" size="sm" variant="outline" onClick={() => setCelebrateKey((current) => current + 1)}>
                Repetir
              </Button>
            </div>
          </Specimen>
        </div>
      </div>
    </Section>
  );
}

function CheckSectionsSpecimen() {
  const options = [
    { key: "venta", title: "Resumen de la semana", description: "CheckSection: la flecha enrolla, la pastilla agrega.", icon: DollarSign, sample: "Venta $5,820.50 (+11.7%)" },
    { key: "metas", title: "Metas del mes", description: "Sin marcar, el contenido se ve apagado.", icon: Target, sample: "Al 8% de la meta" },
  ];
  const [picked, setPicked] = useState<string[]>(["venta"]);
  const [open, setOpen] = useState<string[]>(["venta", "metas"]);
  const all = picked.length === options.length ? true : picked.length === 0 ? false : "mixed";
  return (
    <div className="flex flex-col gap-3">
      <CheckAll checked={all} onChange={(next) => setPicked(next ? options.map((option) => option.key) : [])} label="Seleccionar todo" className="self-start" />
      {options.map((option) => (
        <CheckSection
          key={option.key}
          checked={picked.includes(option.key)}
          onCheckedChange={(checked) => setPicked((current) => (checked ? [...current, option.key] : current.filter((key) => key !== option.key)))}
          open={open.includes(option.key)}
          onOpenChange={(next) => setOpen((current) => (next ? [...current, option.key] : current.filter((key) => key !== option.key)))}
          title={option.title}
          description={option.description}
          icon={option.icon}
        >
          <p className="text-sm">{option.sample}</p>
        </CheckSection>
      ))}
    </div>
  );
}

function ReportVisualsSection() {
  return (
    <Section
      id="informes"
      title="Gráficas, tablas y metas de informe"
      description="Los visores de Xoco IA y el avance de metas. Los usan el chat de Xoco IA y el Informe semanal (Pizarra y vista de la tienda)."
    >
      <div className="grid gap-3 lg:grid-cols-2">
        <AiChartView
          chart={{
            titulo: "Venta por día",
            tipo: "barras",
            etiquetas: ["Sáb 28", "Dom 29", "Lun 30", "Mar 1", "Mié 2", "Jue 3", "Vie 4"],
            series: [
              { nombre: "Esta semana", valores: [820, 1140, 560, 610, 590, 700, 980] },
              { nombre: "Semana anterior", valores: [760, 1010, 600, 540, 620, 650, 900] },
            ],
            formato: "moneda",
            nota: "AiChartView: barras, líneas, área o pastel; `actions` para botones junto al título.",
          }}
        />
        <AiTableView
          table={{
            titulo: "Productos más vendidos",
            columnas: [{ titulo: "Producto", formato: "texto" }, { titulo: "Unidades", formato: "numero" }, { titulo: "Venta", formato: "moneda" }],
            filas: [
              ["Bombones x6", 42, 336],
              ["Tableta 85%", 31, 248],
              ["Crocks 100 g", 18, 126],
            ],
            nota: "AiTableView: números a la derecha, encabezado fijo y scroll en celular.",
          }}
          actions={<CopyButton value="Productos más vendidos" label="Copiar" variant="ghost" size="sm" className="h-7 px-2 text-xs font-normal text-muted-foreground" />}
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <GoalProgress label="Venta del mes" icon={Target} actual="$12,450.00" target="$15,000.00" reachPercent={83} expectedPercent={20} remaining="Faltan $2,550.00 (unos $102.00 por día)" hint="GoalProgress: la rayita marca dónde deberías ir hoy" />
        <GoalProgress label="Ticket promedio del mes" icon={Receipt} actual="$9.80" target="$9.50" reachPercent={103.2} hint="Verde al cumplirla" />
        <GoalProgress label="Visitas del mes" actual="1,240" target={null} reachPercent={null} hint="Sin meta configurada" />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <TrendStat label="Venta" icon={DollarSign} value="$3,240.50" changePercent={12.4} previousValue="$2,883.00" />
        <TrendStat label="Órdenes (clientes)" value="412" changePercent={-6.1} previousValue="439" />
        <TrendStat label="Ticket promedio" icon={Receipt} value="$7.87" changePercent={0} previousValue="$7.87" />
      </div>
      <DayComparisonChart
        title="DayComparisonChart: clientes por día"
        format={(value) => String(value)}
        points={[
          { label: "Sáb 12", current: 28, previous: 30 },
          { label: "Dom 13", current: 18, previous: 14 },
          { label: "Lun 14", current: null, previous: 17 },
          { label: "Mar 15", current: null, previous: 22 },
        ]}
      />
      <DayComparisonList
        columns={[
          { label: "Clientes (órdenes)", format: (value) => String(value) },
          { label: "Ticket promedio", icon: Receipt, format: (value) => `$${value.toFixed(2)}` },
        ]}
        rows={[
          { key: "sab", label: "Sáb 12", metrics: [{ current: 28, previous: 30 }, { current: 50.22, previous: 32.37 }] },
          { key: "dom", label: "Dom 13", metrics: [{ current: 18, previous: 14 }, { current: 29.58, previous: 22.03 }] },
          { key: "lun", label: "Lun 14", metrics: [{ current: null, previous: 17 }, { current: null, previous: 31.2 }] },
        ]}
      />
      <div className="grid gap-4 lg:grid-cols-2">
        <SplitBar
          totalLabel="$3,240.50 en total"
          segments={[
            { label: "Efectivo", value: 1980, valueLabel: "$1,980.00", color: "var(--chart-1)" },
            { label: "Tarjeta y otros medios", value: 1260.5, valueLabel: "$1,260.50", color: "var(--chart-2)" },
          ]}
        />
        <RankedBarList
          items={[
            { key: "a", label: "Trufa clásica", value: 120, valueLabel: "$840.00", detail: "120 uds" },
            { key: "b", label: "Barra 70 %", value: 64, valueLabel: "$512.00", detail: "64 uds" },
            { key: "c", label: "Crocks 100 g", value: 18, valueLabel: "$126.00", detail: "18 uds" },
          ]}
        />
      </div>
      <CheckSectionsSpecimen />
      <InsightList
        items={[
          { key: "1", tone: "good", title: "Vendiste 12% más que la semana pasada", detail: "InsightList: frases cortas con ícono y tono" },
          { key: "2", tone: "warning", title: "Vinieron menos clientes (-6%)", detail: "Pero cada uno gastó lo mismo" },
          { key: "3", tone: "info", title: "El mejor día fue el sábado" },
        ]}
      />
    </Section>
  );
}

const CHECKLIST_SPECIMEN: ChecklistDayBlock = {
  key: "muestra",
  label: "Mediodía",
  startTime: "12:00",
  endTime: "14:00",
  phase: "en-curso",
  minutes: 0,
  done: 1,
  no: 1,
  total: 3,
  items: [
    { id: "1", title: "Verificar tiempos de servicio", minutes: null, mark: { status: "HECHO", note: null, byEmail: "centrika@xoco.com", byName: "Natalia", at: "2026-12-14T18:05:00Z" } },
    { id: "2", title: "Verificar la calidad de la bebida", minutes: null, mark: { status: "NO", note: "La leche llegó cortada; se pidió otra a Planta.", byEmail: "centrika@xoco.com", byName: "Natalia", at: "2026-12-14T18:10:00Z" } },
    { id: "3", title: "Caminata en 8", minutes: 10, mark: null },
  ],
};

const SORTABLE_SPECIMEN = [
  { id: "a", title: "Abrir puertas y encender luces" },
  { id: "b", title: "Limpiar vitrinas" },
  { id: "c", title: "Registrar la temperatura del refrigerador" },
];

function ChecklistsSection() {
  const [block, setBlock] = useState(CHECKLIST_SPECIMEN);
  const [order, setOrder] = useState(SORTABLE_SPECIMEN);
  function mark(_blockKey: string, itemId: string, status: ChecklistStatus | null, note?: string) {
    setBlock((current) => {
      const items = current.items.map((item) =>
        item.id === itemId ? { ...item, mark: status ? { status, note: status === "NO" ? (note ?? null) : null, byEmail: "centrika@xoco.com", byName: "Natalia", at: new Date().toISOString() } : null } : item,
      );
      return { ...current, items, done: items.filter((item) => item.mark?.status === "HECHO").length, no: items.filter((item) => item.mark?.status === "NO").length };
    });
  }
  return (
    <Section id="listas-de-chequeo" title="Listas de chequeo" description="Bloque de actividades que la tienda marca como Hecho o No (con nota). Prueba los botones.">
      <ChecklistBlockCard block={block} onMark={mark} />
      <Specimen label="SortableList: arrastra desde ⋮⋮ (o Espacio + flechas)">
        <SortableList
          className="w-full max-w-md"
          items={order}
          getId={(item) => item.id}
          getLabel={(item) => item.title}
          onReorder={setOrder}
          renderItem={(item, index, { handleProps, isDragging }) => (
            <div className={`flex items-center gap-2 rounded-xl border bg-card p-1.5 pr-3 text-sm ${isDragging ? "border-primary/40 shadow-lg" : "border-border"}`}>
              <SortableHandle {...handleProps} label={`Mover: ${item.title}`} />
              <span className="text-xs font-semibold text-muted-foreground">{index + 1}</span>
              {item.title}
            </div>
          )}
        />
      </Specimen>
    </Section>
  );
}

export function DesignSystemShowcase() {
  return (
    <div className="flex flex-col gap-4">
      <ReportHeader page="admin-diseno" />
      <ButtonsSection />
      <BadgesSection />
      <GuidedFormsSection />
      <ComparisonSection />
      <CardsSection />
      <TablesSection />
      <ReportVisualsSection />
      <ChecklistsSection />
    </div>
  );
}
