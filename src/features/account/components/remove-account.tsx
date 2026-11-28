import { useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Typography } from "@/components/ui/typography";
import { accountErrorMessage } from "../api/account-error";
import type { AccountRecord } from "../api/account-schemas";
import { removeAccount } from "../api/remove-account";

type RemoveAccountProps = {
  account: AccountRecord;
  onClose: () => void;
  onRemoved: () => void;
};

export function RemoveAccount({ account, onClose, onRemoved }: RemoveAccountProps) {
  const cancelButton = useRef<HTMLButtonElement>(null);
  const mutation = useMutation({ mutationFn: () => removeAccount(account.id), onSuccess: onRemoved, networkMode: "always" });

  return (
    <Dialog open onOpenChange={(open) => { if (!open && !mutation.isPending) onClose(); }}>
      <DialogContent initialFocus={cancelButton}>
        <DialogTitle><Typography as="span" variant="title-md">Remove account?</Typography></DialogTitle>
        <DialogDescription className="wrap-break-word">Remove {account.name} from your accounts.</DialogDescription>
        {mutation.isError && (
          <Typography as="p" variant="body-sm" role="alert" className="text-destructive">
            {accountErrorMessage(mutation.error, "Could not remove the account. Try again.")}
          </Typography>
        )}
        <div className="flex flex-wrap justify-end gap-3">
          <Button ref={cancelButton} type="button" variant="outline" onClick={onClose} disabled={mutation.isPending}>Cancel</Button>
          <Button type="button" variant="destructive" onClick={() => mutation.mutate(undefined, { onSuccess: onClose })} disabled={mutation.isPending}>
            {mutation.isPending ? "Removing…" : "Remove"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
