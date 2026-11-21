import { useId, useState, type ComponentProps, type FormEvent } from "react";
import { cn } from "cn";
import { Trash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Typography } from "@/components/ui/typography";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { categories } from "@/lib/dummy";
import type { Account, Category, NewTransaction, Transaction } from "@/types/entity";
import { DateInput } from "@/components/date-input";

type TransactionFormProps = {
  accounts: Account[];
  activeDate: string;
  transaction?: Transaction;
  onSave: (values: NewTransaction) => void;
  onCancel: () => void;
  onDelete?: (trigger: HTMLButtonElement) => void;
};

const transactionTypes = [
  { value: "income", label: "Income" },
  { value: "expense", label: "Expense" },
  { value: "transfer", label: "Transfer" },
];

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

export function TransactionDialogContent({
  finalFocus,
  ...formProps
}: TransactionFormProps & Pick<ComponentProps<typeof DialogContent>, "finalFocus">) {
  return (
    <DialogContent finalFocus={finalFocus} className={formProps.onDelete ? "max-sm:px-4" : undefined}>
      <TransactionForm {...formProps} />
    </DialogContent>
  );
}

function TransactionForm({ accounts, activeDate, transaction, onSave, onCancel, onDelete }: TransactionFormProps) {
  const formId = useId();
  const [transactionType, setTransactionType] = useState<Transaction["type"]>(transaction?.type ?? "expense");
  const [accountId, setAccountId] = useState(transaction && transaction.type !== "transfer" ? transaction.accountId : null);
  const [sourceAccountId, setSourceAccountId] = useState(transaction?.type === "transfer" ? transaction.sourceAccountId : null);
  const [destinationAccountId, setDestinationAccountId] = useState(transaction?.type === "transfer" ? transaction.destinationAccountId : null);
  const [categoryId, setCategoryId] = useState(transaction && transaction.type !== "transfer" ? transaction.categoryId : null);
  const [amount, setAmount] = useState(transaction ? String(transaction.amount) : "");
  const [date, setDate] = useState(transaction?.date ?? activeDate);
  const [description, setDescription] = useState(transaction?.description ?? "");
  const [saveError, setSaveError] = useState(false);
  const actionGap = onDelete ? "gap-2 sm:gap-3" : "gap-3";
  const compactAction = onDelete ? "max-sm:px-2 max-sm:text-sm" : undefined;

  const availableCategories = transactionType === "transfer" ? [] : getCategoriesForType(categories, transactionType);
  const categoryItems = availableCategories.map((category) => ({ label: category.name, value: String(category.id) }));
  const selectedCategoryId = categoryItems.some((item) => item.value === categoryId) ? categoryId : null;
  const hasAccount = (id: string | null) => accounts.some((account) => String(account.id) === id);
  const validTransfer = sourceAccountId && destinationAccountId && sourceAccountId !== destinationAccountId
    && hasAccount(sourceAccountId) && hasAccount(destinationAccountId);
  const validAccountCategory = accountId && selectedCategoryId && hasAccount(accountId);
  const selection = transactionType === "transfer"
    ? validTransfer && { type: transactionType, sourceAccountId, destinationAccountId }
    : validAccountCategory && { type: transactionType, accountId, categoryId: selectedCategoryId };
  const today = localDateString(new Date());

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const numericAmount = Number(amount);
    if (!selection || !Number.isInteger(numericAmount) || numericAmount <= 0 || !date || date > today) return;

    const trimmedDescription = description.trim();
    try {
      onSave({
        ...selection,
        amount: numericAmount,
        currencyCode: "IDR",
        date,
        ...(trimmedDescription ? { description: trimmedDescription } : {}),
      });
    } catch {
      setSaveError(true);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 pt-2">
      <DialogTitle><Typography as="span" variant="title-md">{transaction ? "Edit transaction" : "Add new transaction"}</Typography></DialogTitle>
      <Typography as="label" variant="label-md" className="flex flex-col gap-2">Transaction type
        <Select value={transactionType} items={transactionTypes} onValueChange={(value) => {
          if (value !== "income" && value !== "expense" && value !== "transfer") return;
          setTransactionType(value);
          setCategoryId(null);
        }}>
          <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
          <SelectContent>
            {transactionTypes.map(({ label, value }) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
          </SelectContent>
        </Select>
      </Typography>
      {transactionType === "transfer" ? <>
        <AccountSelect label="Source account" placeholder="Choose source account" accounts={accounts} value={sourceAccountId} onChange={(value) => {
          setSourceAccountId(value);
          if (value === destinationAccountId) setDestinationAccountId(null);
        }} />
        <AccountSelect label="Destination account" placeholder="Choose destination account" accounts={accounts.filter((account) => String(account.id) !== sourceAccountId)} value={destinationAccountId} onChange={setDestinationAccountId} />
      </> : <>
        <AccountSelect label="Account" placeholder="Choose an account" accounts={accounts} value={accountId} onChange={setAccountId} />
        <Typography as="label" variant="label-md" className="flex flex-col gap-2">Category
          <Select items={categoryItems} value={selectedCategoryId} onValueChange={setCategoryId}>
            <SelectTrigger className="w-full"><SelectValue placeholder="Choose a category" /></SelectTrigger>
            <SelectContent>{categoryItems.map(({ label, value }) => <SelectItem key={value} value={value}>{label}</SelectItem>)}</SelectContent>
          </Select>
        </Typography>
      </>}
      <Typography as="label" variant="label-md" htmlFor={formId + "-amount"} className="flex flex-col gap-2">Amount (IDR)
        <Input id={formId + "-amount"} type="number" min="1" step="1" required value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="0" />
      </Typography>
      <Typography as="label" variant="label-md" htmlFor={formId + "-date"} className="flex flex-col gap-2">Date
        <DateInput id={formId + "-date"} label="Choose transaction date" value={date} onChange={setDate} />
      </Typography>
      <Typography as="label" variant="label-md" htmlFor={formId + "-description"} className="flex flex-col gap-2">Description <Typography as="span" variant="body-sm">(optional)</Typography>
        <Textarea id={formId + "-description"} rows={3} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="For example: Weekly groceries" />
      </Typography>
      {saveError && <Typography variant="body-sm" role="alert" className="text-destructive">Could not save the transaction. Try again.</Typography>}
      <div className={cn("flex flex-wrap items-center justify-end pt-2", actionGap)}>
        {onDelete && (
          <Button
            type="button"
            variant="outline"
            className={cn("mr-auto text-destructive", compactAction)}
            onClick={(event) => onDelete(event.currentTarget)}
          >
            <Trash aria-hidden="true" className="hidden size-4 sm:block" />
            Delete
          </Button>
        )}
        <div className={cn("ml-auto flex flex-wrap justify-end", actionGap)}>
          <Button type="button" variant="outline" className={compactAction} onClick={onCancel}>Cancel</Button>
          <Button type="submit" className={compactAction} disabled={!selection}>{transaction ? "Save changes" : "Add transaction"}</Button>
        </div>
      </div>
    </form>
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
  const items = accounts.map((account) => ({ label: account.name, value: String(account.id) }));

  return <Typography as="label" variant="label-md" className="flex flex-col gap-2">{label}
    <Select
      items={items}
      value={items.some((item) => item.value === value) ? value : null}
      onValueChange={onChange}
    >
      <SelectTrigger className="w-full"><SelectValue placeholder={placeholder} /></SelectTrigger>
      <SelectContent>{items.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}</SelectContent>
    </Select>
  </Typography>;
}
