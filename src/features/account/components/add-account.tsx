import { Typography } from "@/components/ui/typography";
import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { CurrencyInput } from "@/components/currency-input";
import { SpacerY } from "@/components/space"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { supportedCurrencies } from "@/config/currencies";
import { accountErrorMessage } from "../api/account-error";
import { createAccount, createAccountSchema } from "../api/create-account";

const currencyOptions: { label: string; value: string }[] = supportedCurrencies.map((currency) => ({
  label: `${currency.name} (${currency.code})`,
  value: currency.code,
}));

export const AddAccount = ({ onCreated }: { onCreated: () => void }) => {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [balance, setBalance] = useState("");
  const [currencyCode, setCurrencyCode] = useState<string | null>(null);
  const [validationError, setValidationError] = useState("");
  const mutation = useMutation({ mutationFn: createAccount, onSuccess: onCreated, networkMode: "always" });

  const resetForm = () => {
    setName("");
    setBalance("");
    setCurrencyCode(null);
    setValidationError("");
    mutation.reset();
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (mutation.isPending) return;
    setOpen(nextOpen);
    if (!nextOpen) resetForm();
  };

  const handleCurrencyChange = (nextCode: string | null) => {
    if (nextCode === currencyCode) return;
    setCurrencyCode(nextCode);
    setBalance("");
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (mutation.isPending) return;
    mutation.reset();
    const result = createAccountSchema.safeParse({ name, balance, currencyCode });
    if (!result.success) {
      setValidationError(result.error.issues[0].message);
      return;
    }

    setValidationError("");
    mutation.mutate(result.data, { onSuccess: () => {
      setOpen(false);
      resetForm();
    } });
  };

  const error = validationError || (mutation.isError && accountErrorMessage(mutation.error, "Could not create the account. Try again."));

  return <Dialog open={open} onOpenChange={handleOpenChange}>
    <DialogTrigger render={<Button className="w-full sm:w-fit" />}>Create Account</DialogTrigger>

    <DialogContent>
      <form onSubmit={handleSubmit}>
        <div className="pt-2">
          <DialogTitle><Typography as="span" variant="title-md">Add new account</Typography></DialogTitle>

          <div className="mt-4">
            <div className="flex flex-col gap-2">
              <Typography as="label" variant="label-md" htmlFor="account-name">Name</Typography>
              <Input
                id="account-name"
                placeholder="example: Credit Card"
                value={name}
                onChange={(event) => setName(event.target.value)}
                disabled={mutation.isPending}
                required
              />
            </div>

            <SpacerY />

            <div className="flex flex-col gap-2">
              <Typography as="label" variant="label-md" htmlFor="account-currency">Currency</Typography>
              <Select
                items={currencyOptions}
                value={currencyCode}
                onValueChange={handleCurrencyChange}
                disabled={mutation.isPending}
              >
                <SelectTrigger id="account-currency" className="w-full">
                  <SelectValue placeholder="Choose currency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {currencyOptions.map((currency) => (
                      <SelectItem key={currency.value} value={currency.value}>
                        {currency.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            <SpacerY />

            <div className="flex flex-col gap-2">
              <Typography as="label" variant="label-md" htmlFor="account-balance">Opening balance</Typography>
              <CurrencyInput
                id="account-balance"
                currencyCode={currencyCode ?? undefined}
                value={balance}
                onValueChange={setBalance}
                disabled={mutation.isPending}
                required
              />
            </div>
          </div>

          <SpacerY />

          {error && <Typography as="p" variant="body-sm" role="alert" className="mb-2 text-destructive">{error}</Typography>}
          <div className="w-full flex items-center justify-end">
            <Button type="submit" disabled={!currencyCode || mutation.isPending}>{mutation.isPending ? "Adding…" : "Add"}</Button>
          </div>
        </div>
      </form>
    </DialogContent>
  </Dialog>
}
