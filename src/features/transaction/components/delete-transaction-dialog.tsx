import { useRef, useState, type ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Typography } from "@/components/ui/typography";
import { deleteDummyTransaction } from "@/lib/dummy";
import type { Transaction } from "@/types/entity";

type DeleteTransactionDialogProps = {
  title: string;
  amount: string;
  onCancel: () => void;
  transactionId: Transaction["id"];
  transactions: Transaction[];
  onDeleted: (transactions: Transaction[]) => void;
} & Pick<ComponentProps<typeof DialogContent>, "finalFocus">;

export function DeleteTransactionDialog({ title, amount, onCancel, transactionId, transactions, onDeleted, finalFocus }: DeleteTransactionDialogProps) {
  const cancelButton = useRef<HTMLButtonElement | null>(null);
  const [deleteError, setDeleteError] = useState(false);

  const handleDelete = () => {
    try {
      const nextTransactions = deleteDummyTransaction(transactions, transactionId);
      onDeleted(nextTransactions);
    } catch {
      setDeleteError(true);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onCancel(); }}>
      <DialogContent initialFocus={cancelButton} finalFocus={finalFocus}>
        <DialogTitle><Typography as="span" variant="title-md">Delete transaction?</Typography></DialogTitle>
        <DialogDescription className="wrap-break-word">{title} · {amount}</DialogDescription>
        {deleteError && <Typography variant="body-sm" role="alert" className="text-destructive">Could not delete the transaction. Try again.</Typography>}
        <div className="flex flex-wrap justify-end gap-3">
          <Button ref={cancelButton} type="button" variant="outline" onClick={onCancel}>Cancel</Button>
          <Button type="button" variant="destructive" onClick={handleDelete}>Delete</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
