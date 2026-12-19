import { useState } from "react";
import { useIsMutating, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { useAuthStore } from "@/lib/stores/auth.store";
import { ApiErrorResponse } from "@/types/api-response";
import { createTransaction } from "../api/create-transaction";
import { TransactionDialogContent, type TransactionAccountOptions, type TransactionSubmission } from "./transaction-form";

type AddTransactionProps = {
  accountOptions: TransactionAccountOptions;
  activeDate: string;
  sessionVersion: number;
  onCreated: (date: string) => void;
};

export function AddTransaction({ accountOptions, activeDate, sessionVersion, onCreated }: AddTransactionProps) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const mutationKey = ["create-transaction", sessionVersion] as const;
  const pendingForSession = useIsMutating({ mutationKey, exact: true }) > 0;
  const mutation = useMutation({
    mutationKey,
    mutationFn: ({ input }: TransactionSubmission) => createTransaction(input),
    networkMode: "always",
    retry: false,
    onSuccess: (_result, { input }) => {
      if (useAuthStore.getState().sessionVersion !== sessionVersion) return;

      onCreated(input.date);
      setOpen(false);
    },
  });

  const handleOpenChange = (nextOpen: boolean) => {
    if (pendingForSession) return;
    if (nextOpen) mutation.reset();
    setOpen(nextOpen);
  };

  const handleAdd = (submission: TransactionSubmission) => {
    if (useAuthStore.getState().sessionVersion !== sessionVersion || queryClient.isMutating({ mutationKey, exact: true })) return;
    mutation.mutate(submission);
  };

  let saveError: string | null = null;
  if (mutation.isError) {
    const error = mutation.error;
    saveError = error instanceof ApiErrorResponse && error.httpStatus !== undefined && error.httpStatus >= 400 && error.httpStatus < 500
      ? error.message || "Could not save the transaction. Try again."
      : "Could not confirm whether the transaction was saved. Check your account before trying again.";
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger disabled={pendingForSession && !mutation.isPending} render={<Button className="w-full @sm:w-auto" />}><Plus className="size-5" /> Add Transaction</DialogTrigger>
      <TransactionDialogContent
        accountOptions={accountOptions}
        activeDate={activeDate}
        sessionVersion={sessionVersion}
        pending={mutation.isPending}
        saveError={saveError}
        onSave={handleAdd}
        onCancel={() => handleOpenChange(false)}
      />
    </Dialog>
  );
}
