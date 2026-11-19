import { useMemo, useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Typography } from "@/components/ui/typography";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createDummyTransaction, loadDummyAccounts, categories } from "@/types/dummy";
import type { Account, Category, Transaction } from "@/types/entity";

type AddTransactionProps = {
  activeDate: string;
  onAdd: (transaction: Transaction) => void;
};

function getCategoriesForType(items: Category[], type: "income" | "expense"): Category[] {
  return items.flatMap((item) => [
    ...(item.type === type ? [item] : []),
    ...(item.children ? getCategoriesForType(item.children, type) : []),
  ]);
}

function localDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function AddTransaction({ activeDate, onAdd }: AddTransactionProps) {
  const accounts = useMemo(() => loadDummyAccounts().filter((account) => account.currency.code === "IDR"), []);
  const [open, setOpen] = useState(false);
  const [transactionType, setTransactionType] = useState<"income" | "expense" | "transfer">("expense");
  const [accountId, setAccountId] = useState<string | null>(null);
  const [sourceAccountId, setSourceAccountId] = useState<string | null>(null);
  const [destinationAccountId, setDestinationAccountId] = useState<string | null>(null);
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(activeDate);
  const [description, setDescription] = useState("");
  const availableCategories = getCategoriesForType(categories, transactionType === "transfer" ? "expense" : transactionType);

  const resetForm = () => {
    setTransactionType("expense");
    setAccountId(null);
    setSourceAccountId(null);
    setDestinationAccountId(null);
    setCategoryId(null);
    setAmount("");
    setDate(activeDate);
    setDescription("");
  };

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (nextOpen) setDate(activeDate);
    else resetForm();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0 || !date) return;
    const optionalDescription = description.trim() ? { description: description.trim() } : {};
    const transaction = transactionType === "transfer"
      ? sourceAccountId && destinationAccountId && sourceAccountId !== destinationAccountId
        ? createDummyTransaction({ type: transactionType, sourceAccountId, destinationAccountId, amount: numericAmount, currencyCode: "IDR", date, ...optionalDescription })
        : null
      : accountId && categoryId
        ? createDummyTransaction({ type: transactionType, accountId, categoryId, amount: numericAmount, currencyCode: "IDR", date, ...optionalDescription })
        : null;
    if (!transaction) return;
    onAdd(transaction);
    resetForm();
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={<Button className="w-full sm:w-fit" />}><Plus size={18} /> Add Transaction</DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain max-w-md rounded-none border-2 border-ink bg-white p-6 text-ink shadow-[6px_6px_0px_var(--ink)] ring-0 sm:max-w-md">
        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <DialogTitle><Typography as="span" variant="title-md">Add new transaction</Typography></DialogTitle>
          <Typography as="label" variant="label-md" className="flex flex-col gap-2">Transaction type
            <Select value={transactionType} onValueChange={(value) => { if (value === "income" || value === "expense" || value === "transfer") { setTransactionType(value); setCategoryId(null); } }}>
              <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="income">Income</SelectItem>
                <SelectItem value="expense">Expense</SelectItem>
                <SelectItem value="transfer">Transfer</SelectItem>
              </SelectContent>
            </Select>
          </Typography>
          {transactionType === "transfer" ? <>
            <AccountSelect label="Source account" placeholder="Choose source account" accounts={accounts} value={sourceAccountId} onChange={setSourceAccountId} />
            <AccountSelect label="Destination account" placeholder="Choose destination account" accounts={accounts.filter((account) => String(account.id) !== sourceAccountId)} value={destinationAccountId} onChange={setDestinationAccountId} />
          </> : <>
            <AccountSelect label="Account" placeholder="Choose an account" accounts={accounts} value={accountId} onChange={setAccountId} />
            <Typography as="label" variant="label-md" className="flex flex-col gap-2">Category
              <Select value={categoryId} onValueChange={setCategoryId}>
                <SelectTrigger className="w-full"><SelectValue placeholder="Choose a category" /></SelectTrigger>
                <SelectContent>{availableCategories.map((category) => <SelectItem key={category.id} value={String(category.id)}>{category.name}</SelectItem>)}</SelectContent>
              </Select>
            </Typography>
          </>}
          <Typography as="label" variant="label-md" htmlFor="transaction-amount" className="flex flex-col gap-2">Amount (IDR)
            <Input id="transaction-amount" type="number" min="1" step="1" required value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="0" />
          </Typography>
          <Typography as="label" variant="label-md" htmlFor="transaction-date" className="flex flex-col gap-2">Date
            <Input id="transaction-date" type="date" max={localDateString(new Date())} required value={date} onChange={(event) => setDate(event.target.value)} />
          </Typography>
          <Typography as="label" variant="label-md" htmlFor="transaction-description" className="flex flex-col gap-2">Description <Typography as="span" variant="body-sm">(optional)</Typography>
            <Textarea id="transaction-description" rows={3} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="For example: Weekly groceries" />
          </Typography>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={!accounts.length || (transactionType === "transfer"
              ? !sourceAccountId || !destinationAccountId || sourceAccountId === destinationAccountId
              : !accountId || !categoryId || !availableCategories.length)}>Add transaction</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function AccountSelect({
  label,
  placeholder,
  accounts,
  value,
  onChange,
}: {
  label: string;
  placeholder: string;
  accounts: Account[];
  value: string | null;
  onChange: (value: string | null) => void;
}) {
  return <Typography as="label" variant="label-md" className="flex flex-col gap-2">{label}
    <Select
      items={accounts.map((account) => ({ label: account.name, value: String(account.id) }))}
      value={value}
      onValueChange={onChange}
    >
      <SelectTrigger className="w-full"><SelectValue placeholder={placeholder} /></SelectTrigger>
      <SelectContent>{accounts.map((account) => <SelectItem key={account.id} value={String(account.id)}>{account.name}</SelectItem>)}</SelectContent>
    </Select>
  </Typography>;
}
