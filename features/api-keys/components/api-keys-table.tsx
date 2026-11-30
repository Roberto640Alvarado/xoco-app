"use client";

import { useState } from "react";
import { KeySquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable, type DataTableColumn } from "@/design-system/components/data-table";
import { InfoBadge, type InfoBadgeTone } from "@/design-system/components/info-badge";
import { Panel } from "@/design-system/components/panel";
import { formatDateTime, formatLongDate } from "@/lib/format";
import { useApiKeys } from "../hooks/use-api-keys";
import type { ApiKey, ApiKeyStatus } from "../types/api-keys.types";
import { RevokeApiKeyDialog } from "./revoke-api-key-dialog";

const STATUS_LABEL: Record<ApiKeyStatus, string> = {
  ACTIVA: "Activa",
  VENCIDA: "Vencida",
  REVOCADA: "Revocada",
};

const STATUS_TONE: Record<ApiKeyStatus, InfoBadgeTone> = {
  ACTIVA: "success",
  VENCIDA: "danger",
  REVOCADA: "neutral",
};

function buildColumns(onRevoke: (key: ApiKey) => void): DataTableColumn<ApiKey>[] {
  return [
    {
      id: "name",
      header: "Nombre",
      label: "Nombre",
      cell: (key) => <span className="font-medium text-foreground">{key.name}</span>,
      accessor: (key) => key.name,
      filter: "text",
      mobile: "title",
    },
    {
      id: "key",
      header: "Llave",
      label: "Llave",
      cell: (key) => <span className="font-mono text-xs text-muted-foreground">{key.maskedKey}</span>,
    },
    {
      id: "createdAt",
      header: "Creada",
      label: "Creada",
      cell: (key) => (
        <span className="text-muted-foreground">
          {formatDateTime(key.createdAt)}
          <span className="block text-xs">{key.createdByEmail}</span>
        </span>
      ),
      nowrap: true,
    },
    {
      id: "expiresAt",
      header: "Vence",
      label: "Vence",
      cell: (key) => (
        <span className="text-muted-foreground">{key.expiresAt ? formatLongDate(key.expiresAt.slice(0, 10)) : "No vence"}</span>
      ),
      nowrap: true,
    },
    {
      id: "lastUsedAt",
      header: "Último uso",
      label: "Último uso",
      cell: (key) => <span className="text-muted-foreground">{key.lastUsedAt ? formatDateTime(key.lastUsedAt) : "Sin uso"}</span>,
      nowrap: true,
    },
    {
      id: "status",
      header: "Estado",
      label: "Estado",
      cell: (key) => (
        <InfoBadge tone={STATUS_TONE[key.status]} dot>
          {STATUS_LABEL[key.status]}
        </InfoBadge>
      ),
      accessor: (key) => STATUS_LABEL[key.status],
      filter: "select",
      nowrap: true,
    },
    {
      id: "actions",
      header: <span className="sr-only">Acciones</span>,
      label: "Acciones",
      cell: (key) =>
        key.status === "REVOCADA" ? null : (
          <Button type="button" size="sm" variant="destructive" onClick={() => onRevoke(key)}>
            Revocar
          </Button>
        ),
      align: "right",
      mobile: "footer",
    },
  ];
}

// Llaves de API: activas, vencidas y revocadas, siempre enmascaradas.
export function ApiKeysTable() {
  const apiKeys = useApiKeys();
  const [toRevoke, setToRevoke] = useState<ApiKey | null>(null);

  return (
    <Panel
      flush
      tourId="api-keys-list"
      icon={KeySquare}
      title="Llaves generadas"
      description="Solo se muestra el inicio y el final de cada llave."
    >
      {apiKeys.isError ? (
        <p className="p-5 text-sm text-destructive">No se pudieron cargar las llaves.</p>
      ) : (
        <DataTable
          columns={buildColumns(setToRevoke)}
          rows={apiKeys.data ?? []}
          getRowKey={(key) => key.id}
          isLoading={apiKeys.isLoading}
          emptyMessage="Todavía no hay llaves de API."
          itemLabel={{ singular: "llave", plural: "llaves" }}
          className="rounded-none border-0 shadow-none"
        />
      )}
      <RevokeApiKeyDialog apiKey={toRevoke} onClose={() => setToRevoke(null)} />
    </Panel>
  );
}
