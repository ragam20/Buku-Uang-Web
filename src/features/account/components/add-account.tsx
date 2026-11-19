import { Typography } from "@/components/ui/typography";
import { useState, type FormEvent } from "react";
import { SpacerY } from "@/components/space"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { currencies } from "@/types/dummy";
import type { Account } from "@/types/entity";
import { createDummyAccount, loadDummyAccounts, saveDummyAccounts } from "@/types/dummy";
import { ListAccount } from "./list-account";

const currencyOptions = currencies.map((currency) => ({
  label: `${currency.name} (${currency.code})`,
  value: currency.code,
}));

export const AddAccount = () => {
  const [accounts, setAccounts] = useState<Account[]>(loadDummyAccounts);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [balance, setBalance] = useState("");
  const [currencyCode, setCurrencyCode] = useState<string | null>(null);

  const resetForm = () => {
    setName("");
    setBalance("");
    setCurrencyCode(null);
  };

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen) resetForm();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const currency = currencies.find((item) => item.code === currencyCode);
    const numericBalance = Number(balance);

    if (!name.trim() || !balance.trim() || !currency || !Number.isFinite(numericBalance)) return;

    const nextAccounts = [createDummyAccount({
      name: name.trim(),
      balance: numericBalance,
      currency,
    }), ...accounts];
    setAccounts(nextAccounts);
    saveDummyAccounts(nextAccounts);
    handleOpenChange(false);
  };

  return <>
    <Dialog open={open} onOpenChange={handleOpenChange}>
    <DialogTrigger render={<Button className="w-full sm:w-fit" />}>Create Account</DialogTrigger>

    <DialogContent className="max-w-md rounded-none border-2 border-ink bg-white p-6 text-ink shadow-[6px_6px_0px_var(--ink)] ring-0 sm:max-w-md">
      <form onSubmit={handleSubmit}>
        <div className="pt-2">
          <DialogTitle><Typography as="span" variant="title-md">Add new account</Typography></DialogTitle>

          <div className="mt-4">
            <div className="flex flex-col gap-2">
              <Typography as="label" variant="label-md" htmlFor="account-name">Name</Typography>
              <Input
                id="account-name"
                placeholder="example: Credit Card" className="p-1 w-full border-[1.5px]"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
              />
            </div>

            <SpacerY />

            <div className="flex flex-col gap-2">
              <Typography as="label" variant="label-md" htmlFor="account-balance">Balance</Typography>
              <Input
                id="account-balance"
                type="number"
                step="any" className="p-1 w-full border-[1.5px]"
                value={balance}
                onChange={(event) => setBalance(event.target.value)}
                required
              />
            </div>

            <SpacerY />

            <div className="flex flex-col gap-2">
              <Typography as="label" variant="label-md" htmlFor="account-currency">Currency</Typography>
              <Select
                items={currencyOptions}
                value={currencyCode}
                onValueChange={setCurrencyCode}
              >
                <SelectTrigger id="account-currency" className="py-4 w-full">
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
          </div>

          <SpacerY />

          <div className="w-full flex items-center justify-end">
            <Button type="submit" disabled={!currencyCode}>Add</Button>
          </div>
        </div>
      </form>
    </DialogContent>
    </Dialog>
    <SpacerY space={4} />
    <ListAccount accounts={accounts} />
  </>
}
