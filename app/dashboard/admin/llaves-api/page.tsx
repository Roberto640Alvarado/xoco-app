"use client";

import { useState } from "react";
import { KeyRound, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NoticeCard } from "@/design-system/components/notice-card";
import { ApiKeysTable } from "@/features/api-keys/components/api-keys-table";
import { CreateApiKeyModal } from "@/features/api-keys/components/create-api-key-modal";
import { ReportHeader } from "@/features/page-guide/components/report-header";

export default function ApiKeysPage() {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <div className="flex flex-col gap-4">
      <ReportHeader page="admin-llaves-api" guide="inline">
        <Button type="button" onClick={() => setModalOpen(true)}>
          <KeyRound aria-hidden="true" />
          Generar llave
        </Button>
      </ReportHeader>

      <NoticeCard
        icon={ShieldCheck}
        title="Acceso total"
        description="Cada llave actúa como el Admin que la creó. Úsala solo en sistemas de la empresa, como el ERP."
      />

      <ApiKeysTable />

      <CreateApiKeyModal open={modalOpen} onOpenChange={setModalOpen} />
    </div>
  );
}
