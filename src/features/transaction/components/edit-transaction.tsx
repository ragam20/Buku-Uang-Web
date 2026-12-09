import { useIsMutating, useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog } from "@/components/ui/dialog";
import { useAuthStore } from "@/lib/stores/auth.store";
import { ApiErrorResponse } from "@/types/api-response";
import type { ListedTransaction } from "@/types/response";
import { updateTransaction, type UpdateTransactionInput } from "../api/update-transaction";
import { TransactionDialogContent, type TransactionAccountOptions } from "./transaction-form";

type EditTransactionProps = {
  transaction: ListedTransaction;
  accountOptions: TransactionAccountOptions;
  sessionVersion: number;
  open: boolean;
  onClose: () => void;
  onUpdated: (id: string, previousDate: string, date: string) => void;
  finalFocus: () => HTMLElement | boolean | null;
};

export function EditTransaction({ transaction, accountOptions, sessionVersion, open, onClose, onUpdated, finalFocus }: EditTransactionProps) {
  const queryClient = useQueryClient();
  const mutationKey = ["update-transaction", sessionVersion] as const;
  const pendingForSession = useIsMutating({ mutationKey, exact: true }) > 0;
  const mutation = useMutation({
    mutationKey,
    mutationFn: (input: UpdateTransactionInput) => updateTransaction(transaction.id, input, sessionVersion),
    networkMode: "always",
    retry: false,
    onSuccess: (_result, input) => {
      if (useAuthStore.getState().sessionVersion !== sessionVersion) return;

      onClose();
      onUpdated(transaction.id, transaction.transactionDate, input.date ?? transaction.transactionDate);
    },
  });

  const close = () => {
    if (queryClient.isMutating({ mutationKey, exact: true })) return;
    mutation.reset();
    onClose();
  };

  const save = (input: UpdateTransactionInput) => {
    if (useAuthStore.getState().sessionVersion !== sessionVersion || queryClient.isMutating({ mutationKey, exact: true })) return;
    mutation.mutate(input);
  };

  const error = mutation.error;
  const saveError = !error ? null : error instanceof ApiErrorResponse && error.httpStatus !== undefined
    ? error.message || "Could not save the transaction. Try again."
    : "Could not confirm whether the transaction was saved. Refresh the list before trying again.";

  return (
    <Dialog open={open} onOpenChange={(nextOpen, event) => {
      if (nextOpen) return;
      if (queryClient.isMutating({ mutationKey, exact: true })) event.cancel();
      else close();
    }}>
      <TransactionDialogContent
        transaction={transaction}
        accountOptions={accountOptions}
        sessionVersion={sessionVersion}
        pending={pendingForSession}
        saveError={saveError}
        onSave={save}
        onCancel={close}
        finalFocus={finalFocus}
      />
    </Dialog>
  );
}
