import { useRef, useState, type ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Typography } from "@/components/ui/typography";

type DeleteTransactionDialogProps = {
  title: string;
  amount: string;
  onCancel: () => void;
  onDelete: () => void;
} & Pick<ComponentProps<typeof DialogContent>, "finalFocus">;

export function DeleteTransactionDialog({ title, amount, onCancel, onDelete, finalFocus }: DeleteTransactionDialogProps) {
  const cancelButton = useRef<HTMLButtonElement | null>(null);
  const [deleteError, setDeleteError] = useState(false);

  const handleDelete = () => {
    try {
      onDelete();
    } catch {
      setDeleteError(true);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onCancel(); }}>
      <DialogContent initialFocus={cancelButton} finalFocus={finalFocus} className="max-w-[min(calc(100%-2rem),28rem)] rounded-none border-2 border-ink bg-white p-6 text-ink shadow-[6px_6px_0px_var(--ink)] ring-0 sm:max-w-md">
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
