import { Typography } from "@/components/ui/typography";
import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { CurrencyInput } from "@/components/currency-input";
import { SpacerY } from "@/components/space"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { accountErrorMessage } from "../api/account-error";
import type { AccountRecord } from "@/types/entity";
import { accountFieldsSchema } from "../api/account-schemas";
import { updateAccount } from "../api/update-account";

interface EditAccountProps {
  account: AccountRecord;
  onClose: () => void;
  onSaved: (balanceChanged: boolean) => void;
}

function toBalanceUnits(balance: string) {
  const [whole, fraction = ""] = balance.split(".");
  return BigInt(whole + fraction.padEnd(4, "0"));
}

export const EditAccount = ({ account, onClose, onSaved }: EditAccountProps) => {
  const nameInputId = `edit-account-name-${account.id}`
  const balanceInputId = `edit-account-balance-${account.id}`
  const [name, setName] = useState(account.name);
  const [balance, setBalance] = useState(() => {
    const [whole, fraction = ""] = account.balance.split(".");
    const significantFraction = fraction.replace(/0+$/, "");
    return significantFraction ? `${whole}.${significantFraction}` : whole;
  });
  const [validationError, setValidationError] = useState("");
  const mutation = useMutation({
    mutationFn: (changes: Parameters<typeof updateAccount>[1]) => updateAccount(account.id, changes),
    onSuccess: (_result, changes) => onSaved(changes.balance !== undefined),
    networkMode: "always",
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (mutation.isPending) return;
    mutation.reset();
    const result = accountFieldsSchema.safeParse({ name, balance });
    if (!result.success) {
      setValidationError(result.error.issues[0].message);
      return;
    }

    const changes: Parameters<typeof updateAccount>[1] = {};
    if (result.data.name !== account.name) changes.name = result.data.name;
    if (toBalanceUnits(result.data.balance) !== toBalanceUnits(account.balance)) {
      const [, fraction = ""] = result.data.balance.split(".");
      if (fraction.length > account.currency.decimalPlaces) {
        setValidationError("Current balance has too many decimal places for this currency");
        return;
      }
      changes.balance = result.data.balance;
    }

    setValidationError("");
    if (changes.name === undefined && changes.balance === undefined) {
      onClose();
      return;
    }

    mutation.mutate(changes, { onSuccess: onClose });
  };

  const error = validationError || (mutation.isError && accountErrorMessage(mutation.error, "Could not save the account. Try again."));

  return (
    <Dialog open onOpenChange={(open) => !open && !mutation.isPending && onClose()}>
      <DialogContent>
        <form className="pt-2" onSubmit={handleSubmit}>
          <DialogTitle><Typography as="span" variant="title-md">Edit account</Typography></DialogTitle>

          <div className="mt-4">
            <div className="flex flex-col gap-2">
              <Typography as="label" variant="label-md" htmlFor={nameInputId}>Name</Typography>
              <Input id={nameInputId} value={name} onChange={(event) => setName(event.target.value)} disabled={mutation.isPending} required />
            </div>

            <SpacerY />

            <div className="flex flex-col gap-2">
              <Typography as="label" variant="label-md" htmlFor={balanceInputId}>Current balance ({account.currency.code})</Typography>
              <CurrencyInput
                id={balanceInputId}
                currency={account.currency}
                value={balance}
                onValueChange={setBalance}
                allowNegative
                disabled={mutation.isPending}
                required
              />
              <DialogDescription>Changing the balance creates a balance adjustment.</DialogDescription>
            </div>
          </div>

          <SpacerY />

          {error && <Typography as="p" variant="body-sm" role="alert" className="mb-2 text-destructive">{error}</Typography>}
          <div className="w-full flex items-center justify-end">
            <Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? "Saving…" : "Save"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
