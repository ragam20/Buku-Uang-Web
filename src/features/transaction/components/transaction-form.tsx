import { useId, useRef, useState, type ComponentProps, type FormEvent } from "react";
import { CurrencyInput } from "@/components/currency-input";
import { SearchableCategorySelect } from "@/components/Searchable-category-select";
import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
} from "@/components/ui/combobox";
import { DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Typography } from "@/components/ui/typography";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { categories } from "@/lib/dummy";
import type { Account, Category, NewTransaction, Transaction } from "@/types/entity";
import { DateInput } from "@/components/date-input";
import { supportedCurrencies, type CurrencyCode } from "@/config/currencies";
import { formatTransactionAmount } from "../format-transaction-amount";
import { calculateReceivedAmount, getDummyExchangeRate, parseExchangeRate } from "../transfer-conversion";

type TransactionAccount = Pick<Account, "id" | "name"> & {
  currency: Pick<Account["currency"], "code" | "name">;
};

export type TransactionAccountOptions = {
  accounts: TransactionAccount[];
  legacyAccounts: TransactionAccount[];
  loading: boolean;
  loadError: string | null;
  retry: () => void;
};

type TransactionFormProps = {
  accountOptions: TransactionAccountOptions;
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

function TransactionForm({ accountOptions, activeDate, transaction, onSave, onCancel, onDelete }: TransactionFormProps) {
  const formId = useId();
  const { accounts, legacyAccounts } = accountOptions;
  const [transactionType, setTransactionType] = useState<Transaction["type"]>(transaction?.type ?? "expense");
  const [name, setName] = useState(transaction?.name ?? "");
  const [showNameError, setShowNameError] = useState(false);
  const savedAccountId = transaction && transaction.type !== "transfer" ? transaction.accountId : null;
  const savedSourceAccountId = transaction?.type === "transfer" ? transaction.sourceAccountId : null;
  const savedDestinationAccountId = transaction?.type === "transfer" ? transaction.destinationAccountId : null;
  const savedConversion = transaction?.type === "transfer" ? transaction.conversion : undefined;
  const firstAccountId = accounts[0] && String(accounts[0].id);
  const [accountId, setAccountId] = useState(() => transaction ? savedAccountId : firstAccountId ?? null);
  const [sourceAccountId, setSourceAccountId] = useState(() => transaction ? savedSourceAccountId : firstAccountId ?? null);
  const [destinationAccountId, setDestinationAccountId] = useState(savedDestinationAccountId);
  const [rateDraft, setRateDraft] = useState(() => savedConversion && transaction ? {
    pair: `${transaction.currencyCode}/${savedConversion.destinationCurrencyCode}`,
    value: savedConversion.exchangeRate,
  } : null);
  const [category, setCategory] = useState(() => {
    if (!transaction || transaction.type === "transfer") return null;
    const name = transaction.categoryName ?? getCategoriesForType(categories, transaction.type)
      .find((item) => String(item.id) === transaction.categoryId)?.name;
    return { value: transaction.categoryId, label: name ?? "" };
  });
  const [amount, setAmount] = useState(() => transaction
    ? transaction.amount.toLocaleString("en-US", { useGrouping: false, maximumSignificantDigits: 21 })
    : "");
  const [amountCurrencyCode, setAmountCurrencyCode] = useState<CurrencyCode | undefined>(transaction?.currencyCode);
  const [date, setDate] = useState(transaction?.date ?? activeDate);
  const [description, setDescription] = useState(transaction?.description ?? "");
  const [saveError, setSaveError] = useState(false);

  if (!transaction && firstAccountId !== undefined) {
    if (accountId === null) setAccountId(firstAccountId);
    if (sourceAccountId === null) setSourceAccountId(firstAccountId);
  }

  const findAccount = (id: string | null, savedId: string | null, savedCurrencyCode = transaction?.currencyCode) => {
    if (id === null) return null;
    const account = accounts.find((item) => String(item.id) === id);
    if (account) return account;
    const savedCurrency = supportedCurrencies.find(({ code }) => code === savedCurrencyCode);
    if (id !== savedId || !savedCurrency) return null;
    const legacyAccount = legacyAccounts.find((item) => String(item.id) === id);
    return {
      id,
      name: legacyAccount?.name ?? "Saved account",
      currency: savedCurrency,
    };
  };
  const selectedAccount = findAccount(accountId, savedAccountId);
  const sourceAccount = findAccount(sourceAccountId, savedSourceAccountId);
  const destinationAccount = findAccount(destinationAccountId, savedDestinationAccountId, savedConversion?.destinationCurrencyCode);
  const currency = supportedCurrencies.find(({ code }) => code === (transactionType === "transfer"
    ? sourceAccount : selectedAccount)?.currency.code);
  if (currency && currency.code !== amountCurrencyCode) {
    setAmountCurrencyCode(currency.code);
    if (amountCurrencyCode) setAmount("");
  }

  const destinationCurrency = supportedCurrencies.find(({ code }) => code === destinationAccount?.currency.code);
  const validTransfer = sourceAccountId && destinationAccountId && sourceAccountId !== destinationAccountId
    && sourceAccount && destinationCurrency;
  const selection = transactionType === "transfer"
    ? validTransfer && { type: transactionType, sourceAccountId, destinationAccountId }
    : accountId && category?.value && selectedAccount && {
      type: transactionType,
      accountId,
      categoryId: category.value,
      ...(category.label ? { categoryName: category.label } : {}),
    };
  const today = localDateString(new Date());
  const trimmedName = name.trim();
  const nameError = showNameError && !trimmedName;
  const [, fraction] = amount.split(".");
  const numericAmount = Number(amount);
  const validAmount = currency && (fraction?.length ?? 0) <= currency.decimalPlaces && numericAmount > 0
    && Number.isSafeInteger(Math.round(numericAmount * 10 ** currency.decimalPlaces));

  const ratePair = transactionType === "transfer" && validTransfer && currency && destinationCurrency
    && currency.code !== destinationCurrency.code ? `${currency.code}/${destinationCurrency.code}` : null;
  if (rateDraft && rateDraft.pair !== ratePair) setRateDraft(null);

  const referenceRate = ratePair && currency && destinationCurrency
    ? getDummyExchangeRate(currency.code, destinationCurrency.code) : null;
  const rateValue = rateDraft && rateDraft.pair === ratePair ? rateDraft.value : referenceRate ?? "";
  const exchangeRate = ratePair ? parseExchangeRate(rateValue) : null;
  const receivedAmount = exchangeRate && validAmount && destinationCurrency
    ? calculateReceivedAmount(amount, exchangeRate, destinationCurrency.decimalPlaces) : null;
  const conversion = exchangeRate && destinationCurrency && receivedAmount !== null ? {
    exchangeRate,
    destinationCurrencyCode: destinationCurrency.code,
    destinationAmount: receivedAmount,
  } : undefined;
  const rateError = ratePair && (!exchangeRate ? "Enter a positive decimal exchange rate."
    : validAmount && !conversion ? "The amount received is too small or too large." : null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!trimmedName) {
      setShowNameError(true);
      return;
    }
    if (!selection || !currency || !date || date > today || !validAmount || (ratePair && !conversion)) return;

    const trimmedDescription = description.trim();
    try {
      onSave({
        ...selection,
        name: trimmedName,
        amount: numericAmount,
        currencyCode: currency.code,
        date,
        ...(conversion ? { conversion } : {}),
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
      <div className="flex flex-col gap-2">
        <Typography as="label" variant="label-md" htmlFor={formId + "-name"}>Transaction name</Typography>
        <Input
          id={formId + "-name"}
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
          pattern="\s*\S[\s\S]*"
          aria-invalid={nameError}
          aria-describedby={nameError ? formId + "-name-error" : undefined}
          onInvalid={(event) => {
            event.preventDefault();
            setShowNameError(true);
            event.currentTarget.focus();
          }}
        />
        {nameError && <Typography id={formId + "-name-error"} variant="body-sm" role="alert" className="text-destructive">Enter a transaction name</Typography>}
      </div>
      {transactionType === "transfer" ? <>
        <AccountSelect key="source" label="Source account" placeholder="Choose source account" accountOptions={accountOptions} value={sourceAccount} onChange={(value) => {
          setSourceAccountId(value);
          if (value === destinationAccountId) setDestinationAccountId(null);
        }} />
        <AccountSelect label="Destination account" placeholder="Choose destination account" accountOptions={accountOptions} excludedId={sourceAccountId} value={destinationAccount} onChange={setDestinationAccountId} />
        {ratePair && currency && destinationCurrency && <div className="flex flex-col gap-2">
          <Typography as="label" variant="label-md" htmlFor={formId + "-exchange-rate"}>Exchange rate</Typography>
          <div className="flex items-center gap-2">
            <Input
              id={formId + "-exchange-rate"}
              className="min-w-0 tabular-nums"
              inputMode="decimal"
              value={rateValue}
              onChange={(event) => setRateDraft({ pair: ratePair, value: event.target.value })}
              aria-required="true"
              aria-invalid={Boolean(rateError)}
              aria-describedby={`${formId}-rate-reference${rateError ? ` ${formId}-rate-error` : ""}`}
            />
            <Button type="button" variant="outline" disabled={referenceRate === null} onClick={() => setRateDraft(null)}>Reset</Button>
          </div>
          <Typography id={formId + "-rate-reference"} variant="body-sm" className="text-muted-foreground">
            {currency.code} → {destinationCurrency.code}
            {referenceRate && ` · Sample rate · 1 ${currency.code} ${currency.code === "IDR" ? "≈" : "="} ${referenceRate} ${destinationCurrency.code}`}
          </Typography>
          {rateError && <Typography id={formId + "-rate-error"} variant="body-sm" role="alert" className="text-destructive">{rateError}</Typography>}
        </div>}
      </> : <>
        <AccountSelect key="account" label="Account" placeholder="Choose an account" accountOptions={accountOptions} value={selectedAccount} onChange={setAccountId} />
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
          currencyCode={currency?.code}
          value={amount}
          onValueChange={setAmount}
          placeholder="0"
          pattern="[0-9.,]*[1-9][0-9.,]*"
          required
        />
        {conversion && <Typography variant="body-sm" className="text-muted-foreground">
          Amount received · {formatTransactionAmount(conversion.destinationAmount, conversion.destinationCurrencyCode)}
        </Typography>}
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
          <Button type="submit" disabled={!selection || Boolean(rateError)}>{transaction ? "Save changes" : "Add transaction"}</Button>
        </div>
      </div>
    </form>
  );
}

function accountLabel(account: TransactionAccount) {
  return `${account.name} - ${account.currency.name}`;
}

function AccountSelect({
  label,
  placeholder,
  accountOptions: { accounts, loading, loadError, retry },
  excludedId,
  value,
  onChange,
}: {
  label: string;
  placeholder: string;
  accountOptions: TransactionAccountOptions;
  excludedId?: string | null;
  value: TransactionAccount | null;
  onChange: (value: string) => void;
}) {
  const id = useId();
  const searchInput = useRef<HTMLInputElement>(null);
  const [inputValue, setInputValue] = useState("");
  const search = inputValue.trim().toLowerCase();
  const items = accounts.filter((account) => String(account.id) !== excludedId
    && accountLabel(account).toLowerCase().includes(search));

  return <div className="flex flex-col gap-2">
    <Typography as="label" variant="label-md" htmlFor={id}>{label}</Typography>
    <Combobox
      items={items}
      value={value}
      onValueChange={(account) => { if (account) onChange(String(account.id)); }}
      inputValue={inputValue}
      onInputValueChange={setInputValue}
      onOpenChange={(open) => { if (!open) setInputValue(""); }}
      filter={null}
      itemToStringLabel={accountLabel}
      itemToStringValue={(account) => String(account.id)}
      isItemEqualToValue={(item, selected) => item.id === selected.id}
    >
      <ComboboxTrigger
        id={id}
        type="button"
        className="flex min-h-[46px] w-full items-center justify-between gap-2 rounded-none border-[1.5px] border-ink bg-transparent py-2 pr-2 pl-2.5 text-left text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 data-placeholder:text-muted-foreground dark:bg-input/30"
      >
        <span className="truncate">{value ? accountLabel(value) : placeholder}</span>
      </ComboboxTrigger>
      <ComboboxContent
        aria-label={placeholder}
        sideOffset={4}
        className="flex min-w-0 flex-col rounded-none border-[1.5px] border-ink text-sm shadow-none ring-0"
      >
        <div className="shrink-0 border-b border-ink/20 p-2">
          <ComboboxInput
            ref={searchInput}
            showTrigger={false}
            className="min-h-[46px] rounded-none [&>[data-slot=input-group-addon]]:hidden"
            placeholder="Search accounts"
            aria-label="Search accounts"
            onKeyDown={(event) => { if (event.key === "Enter") event.preventDefault(); }}
          />
        </div>
        {loadError && <div className="flex items-center justify-between gap-2 px-3 py-2">
          <p role="status" className="text-destructive">{loadError}</p>
          <Button type="button" variant="outline" size="xs" onClick={() => {
            searchInput.current?.focus();
            retry();
          }}>Retry</Button>
        </div>}
        {!loadError && <ComboboxEmpty className="justify-start px-3 text-left">
          {loading ? "Loading accounts…" : "No accounts found"}
        </ComboboxEmpty>}
        <ComboboxList className="min-h-0">
          {(account: TransactionAccount) => (
            <ComboboxItem key={account.id} value={account} className="rounded-none py-2 pl-2">
              <span className="min-w-0 wrap-break-word">{accountLabel(account)}</span>
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  </div>;
}
