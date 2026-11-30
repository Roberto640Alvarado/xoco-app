"use client";

import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useRevokeApiKey } from "../hooks/use-revoke-api-key";
import type { ApiKey } from "../types/api-keys.types";

interface RevokeApiKeyDialogProps {
  apiKey: ApiKey | null;
  onClose: () => void;
}

// Confirmación antes de revocar: el sistema que usa la llave pierde el acceso
// de inmediato y no hay forma de reactivarla (se genera otra).
export function RevokeApiKeyDialog({ apiKey, onClose }: RevokeApiKeyDialogProps) {
  const revoke = useRevokeApiKey();

  function close() {
    revoke.reset();
    onClose();
  }

  return (
    <ConfirmDialog
      open={apiKey !== null}
      onOpenChange={(next) => !next && close()}
      title="Revocar llave"
      description={`"${apiKey?.name ?? ""}" deja de funcionar de inmediato y no se puede reactivar.`}
      confirmLabel="Revocar llave"
      variant="destructive"
      isLoading={revoke.isPending}
      errorMessage={revoke.error?.message}
      onConfirm={() => apiKey && revoke.mutate(apiKey.id, { onSuccess: close })}
    />
  );
}
