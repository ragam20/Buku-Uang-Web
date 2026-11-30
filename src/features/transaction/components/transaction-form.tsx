import { useId, useState, type ComponentProps, type FormEvent } from "react";
import { CurrencyInput } from "@/components/currency-input";
import { SearchableCategorySelect } from "@/components/Searchable-category-select";
import { Button } from "@/components/ui/button";
import { DialogContent, DialogTitle } from "@/components/ui/dialog";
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
    <DialogContent finalFocus={finalFocus}>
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
  const [category, setCategory] = useState(() => {
    if (!transaction || transaction.type === "transfer") return null;
    const name = transaction.categoryName ?? getCategoriesForType(categories, transaction.type)
      .find((item) => String(item.id) === transaction.categoryId)?.name;
    return { value: transaction.categoryId, label: name ?? "" };
  });
  const [amount, setAmount] = useState(() => transaction
    ? transaction.amount.toLocaleString("en-US", { useGrouping: false, maximumSignificantDigits: 21 })
    : "");
  const [date, setDate] = useState(transaction?.date ?? activeDate);
  const [description, setDescription] = useState(transaction?.description ?? "");
  const [saveError, setSaveError] = useState(false);

  const findAccount = (id: string | null) => accounts.find((account) => String(account.id) === id);
  const selectedAccount = findAccount(transactionType === "transfer" ? sourceAccountId : accountId);
  const currencyCode = selectedAccount?.currency.code;
  const validTransfer = sourceAccountId && destinationAccountId && sourceAccountId !== destinationAccountId
    && selectedAccount && findAccount(destinationAccountId);
  const selection = transactionType === "transfer"
    ? validTransfer && { type: transactionType, sourceAccountId, destinationAccountId }
    : accountId && category?.value && selectedAccount && {
      type: transactionType,
      accountId,
      categoryId: category.value,
      ...(category.label ? { categoryName: category.label } : {}),
    };
  const today = localDateString(new Date());

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const numericAmount = Number(amount);
    if (!selection || currencyCode !== "IDR" || !Number.isInteger(numericAmount) || numericAmount <= 0 || !date || date > today) return;

    const trimmedDescription = description.trim();
    try {
      onSave({
        ...selection,
        amount: numericAmount,
        currencyCode,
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
          if (value === transactionType || (value !== "income" && value !== "expense" && value !== "transfer")) return;
          setTransactionType(value);
          setCategory(null);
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
        <div className="flex flex-col gap-2">
          <Typography as="label" variant="label-md" htmlFor={formId + "-category"}>Category</Typography>
          <SearchableCategorySelect
            key={transactionType}
            id={formId + "-category"}
            type={transactionType}
            value={category}
            onValueChange={setCategory}
          />
        </div>
      </>}
      <div className="flex flex-col gap-2">
        <Typography as="label" variant="label-md" htmlFor={formId + "-amount"}>Amount</Typography>
        <CurrencyInput
          id={formId + "-amount"}
          currencyCode={currencyCode}
          value={amount}
          onValueChange={setAmount}
          placeholder="0"
          pattern="[0-9.]*[1-9][0-9.]*"
          required
        />
      </div>
      <Typography as="label" variant="label-md" htmlFor={formId + "-date"} className="flex flex-col gap-2">Date
        <DateInput id={formId + "-date"} label="Choose transaction date" value={date} onChange={setDate} />
      </Typography>
      <Typography as="label" variant="label-md" htmlFor={formId + "-description"} className="flex flex-col gap-2">Description <Typography as="span" variant="body-sm">(optional)</Typography>
        <Textarea id={formId + "-description"} rows={3} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="For example: Weekly groceries" />
      </Typography>
      {saveError && <Typography variant="body-sm" role="alert" className="text-destructive">Could not save the transaction. Try again.</Typography>}
      <div className="flex flex-wrap justify-end gap-3 pt-2">
        {onDelete && <Button type="button" variant="destructive" className="mr-auto" onClick={(event) => onDelete(event.currentTarget)}>Delete</Button>}
        <div className="ml-auto flex flex-wrap justify-end gap-3">
          <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
          <Button type="submit" disabled={!selection}>{transaction ? "Save changes" : "Add transaction"}</Button>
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
