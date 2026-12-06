import { useId, useRef, useState, type FormEvent } from "react";
import { skipToken, useQuery } from "@tanstack/react-query";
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
import type { AccountRecord, CategoryOption } from "@/types/entity";
import { DateInput } from "@/components/date-input";
import { supportedCurrencies, type CurrencyCode } from "@/config/currencies";
import type { CreateTransactionInput } from "../api/create-transaction";
import { getExchangeRate } from "../api/get-exchange-rate";
import { formatTransactionAmount } from "../format-transaction-amount";
import { calculateReceivedAmount, parseExchangeRate } from "../transfer-conversion";

type TransactionAccount = Pick<AccountRecord, "id" | "name" | "currency">;

export type TransactionAccountOptions = {
  accounts: TransactionAccount[];
  loading: boolean;
  loadError: string | null;
  retry: () => void;
};

export type TransactionSubmission = {
  input: CreateTransactionInput;
  currencyCode: CurrencyCode;
  categoryName?: string;
};

type TransactionFormProps = {
  accountOptions: TransactionAccountOptions;
  activeDate: string;
  sessionVersion: number;
  pending: boolean;
  saveError: string | null;
  onSave: (submission: TransactionSubmission) => void;
  onCancel: () => void;
};

const maxAmount = 1_000_000_000;
const maxNameLength = 100;
const maxDescriptionLength = 255;

const transactionTypes = [
  { value: "income", label: "Income" },
  { value: "expense", label: "Expense" },
  { value: "transfer", label: "Transfer" },
];

function localDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function TransactionDialogContent(props: TransactionFormProps) {
  return (
    <DialogContent showCloseButton={!props.pending}>
      <TransactionForm {...props} />
    </DialogContent>
  );
}

function TransactionForm({ accountOptions, activeDate, sessionVersion, pending, saveError, onSave, onCancel }: TransactionFormProps) {
  const formId = useId();
  const { accounts } = accountOptions;
  const firstAccountId = accounts[0]?.id ?? null;
  const [transactionType, setTransactionType] = useState<CreateTransactionInput["type"]>("expense");
  const [name, setName] = useState("");
  const [showNameError, setShowNameError] = useState(false);
  const [accountId, setAccountId] = useState(firstAccountId);
  const [sourceAccountId, setSourceAccountId] = useState(firstAccountId);
  const [destinationAccountId, setDestinationAccountId] = useState<string | null>(null);
  const [rateDraft, setRateDraft] = useState<{ pair: string; value: string } | null>(null);
  const [category, setCategory] = useState<CategoryOption | null>(null);
  const [amount, setAmount] = useState("");
  const [amountCurrencyCode, setAmountCurrencyCode] = useState<CurrencyCode>();
  const [date, setDate] = useState(activeDate);
  const [description, setDescription] = useState("");

  if (firstAccountId !== null) {
    if (accountId === null) setAccountId(firstAccountId);
    if (sourceAccountId === null) setSourceAccountId(firstAccountId);
  }
  const selectedAccount = accounts.find(({ id }) => id === accountId);
  const sourceAccount = accounts.find(({ id }) => id === sourceAccountId);
  const destinationAccount = accounts.find(({ id }) => id === destinationAccountId);
  const isTransfer = transactionType === "transfer";
  const currency = supportedCurrencies.find(({ code }) => code === (isTransfer ? sourceAccount : selectedAccount)?.currency.code);
  if (currency?.code !== amountCurrencyCode) {
    setAmountCurrencyCode(currency?.code);
    setAmount("");
  }

  const destinationCurrency = supportedCurrencies.find(({ code }) => code === destinationAccount?.currency.code);
  const validTransfer = sourceAccount && destinationAccount && sourceAccount.id !== destinationAccount.id;
  const hasSelection = isTransfer ? validTransfer : selectedAccount && category;
  const today = localDateString(new Date());
  const trimmedName = name.trim();
  const nameError = showNameError && (!trimmedName ? "Enter a transaction name"
    : trimmedName.length > maxNameLength ? "Use 100 characters or fewer"
    : trimmedName.includes("\0") ? "Name must not contain null characters" : null);
  const trimmedDescription = description.trim();
  const descriptionError = trimmedDescription.includes("\0") ? "Description must not contain null characters" : null;
  const numericAmount = Number(amount);
  const amountTooLarge = numericAmount > maxAmount;
  const validAmount = numericAmount > 0 && !amountTooLarge;
  const decimalAmount = amount.replace(/^0+(?=\d)/, "");

  const ratePair = isTransfer && validTransfer && currency && destinationCurrency && currency.code !== destinationCurrency.code
    ? { base: currency.code, quote: destinationCurrency.code } : null;
  const pairKey = ratePair && `${ratePair.base}/${ratePair.quote}`;
  if (rateDraft && rateDraft.pair !== pairKey) setRateDraft(null);

  const rateQuery = useQuery({
    queryKey: ["exchange-rates", sessionVersion, ratePair?.base, ratePair?.quote],
    queryFn: ratePair ? ({ signal }) => getExchangeRate(ratePair.base, ratePair.quote, signal) : skipToken,
    networkMode: "always",
  });
  const referenceRate = rateQuery.data;
  const rateValue = rateDraft && rateDraft.pair === pairKey ? rateDraft.value : referenceRate ?? "";
  const exchangeRate = ratePair ? parseExchangeRate(rateValue) : null;
  const receivedAmount = exchangeRate && validAmount && destinationCurrency
    ? calculateReceivedAmount(decimalAmount, exchangeRate, destinationCurrency.decimalPlaces) : null;
  const rateError = ratePair && (rateValue.trim() && !exchangeRate
    ? "Enter a positive rate with up to 15 whole digits and 18 decimal places."
    : exchangeRate && validAmount && receivedAmount === null ? "The amount received is too small or too large." : null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return;
    if (!trimmedName || trimmedName.length > maxNameLength || trimmedName.includes("\0")) {
      setShowNameError(true);
      return;
    }
    if (!currency || !date || date > today || !validAmount || descriptionError || trimmedDescription.length > maxDescriptionLength) return;

    const common = { name: trimmedName, date, ...(trimmedDescription ? { description: trimmedDescription } : {}) };
    if (isTransfer) {
      if (!validTransfer || (ratePair && (!exchangeRate || receivedAmount === null))) return;

      onSave({
        input: {
          ...common,
          type: transactionType,
          sourceAccountId: sourceAccount.id,
          destinationAccountId: destinationAccount.id,
          amount: decimalAmount,
          ...(exchangeRate ? { exchangeRate } : {}),
        },
        currencyCode: currency.code,
      });
    } else if (selectedAccount && category) {
      onSave({
        input: { ...common, type: transactionType, accountId: selectedAccount.id, categoryId: category.value, amount: numericAmount },
        currencyCode: currency.code,
        categoryName: category.label,
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="pt-2" aria-busy={pending}>
      <fieldset disabled={pending} className="min-w-0 space-y-4">
        <DialogTitle><Typography as="span" variant="title-md">Add new transaction</Typography></DialogTitle>
        <Typography as="label" variant="label-md" className="flex flex-col gap-2">Transaction type
          <Select disabled={pending} value={transactionType} items={transactionTypes} onValueChange={(value) => {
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
            maxLength={maxNameLength}
            pattern="\s*\S[\s\S]*"
            aria-invalid={Boolean(nameError)}
            aria-describedby={nameError ? formId + "-name-error" : undefined}
            onInvalid={(event) => {
              event.preventDefault();
              setShowNameError(true);
              event.currentTarget.focus();
            }}
          />
          {nameError && <Typography id={formId + "-name-error"} variant="body-sm" role="alert" className="text-destructive">{nameError}</Typography>}
        </div>
        {isTransfer ? <>
          <AccountSelect key="source" label="Source account" placeholder="Choose source account" accountOptions={accountOptions} disabled={pending} value={sourceAccount ?? null} onChange={(value) => {
            setSourceAccountId(value);
            if (value === destinationAccountId) setDestinationAccountId(null);
          }} />
          <AccountSelect label="Destination account" placeholder="Choose destination account" accountOptions={accountOptions} disabled={pending} excludedId={sourceAccount?.id} value={destinationAccount ?? null} onChange={setDestinationAccountId} />
          {ratePair && pairKey && <div className="flex flex-col gap-2">
            <Typography as="label" variant="label-md" htmlFor={formId + "-exchange-rate"}>Exchange rate</Typography>
            <div className="flex items-center gap-2">
              <Input
                id={formId + "-exchange-rate"}
                className="min-w-0 tabular-nums"
                inputMode="decimal"
                value={rateValue}
                onChange={(event) => setRateDraft({ pair: pairKey, value: event.target.value })}
                aria-required="true"
                aria-invalid={Boolean(rateError)}
                aria-describedby={`${formId}-rate-reference${rateError ? ` ${formId}-rate-error` : ""}`}
              />
              <Button type="button" variant="outline" disabled={!referenceRate || !rateDraft} onClick={() => setRateDraft(null)}>Reset</Button>
            </div>
            <Typography id={formId + "-rate-reference"} variant="body-sm" className="text-muted-foreground">
              {ratePair.base} → {ratePair.quote}
              {referenceRate && ` · Suggested rate · 1 ${ratePair.base} ≈ ${referenceRate} ${ratePair.quote}`}
              {!referenceRate && (rateQuery.isPending ? " · Loading suggested rate…" : " · Suggested rate unavailable. Enter a rate manually.")}
            </Typography>
            {rateError && <Typography id={formId + "-rate-error"} variant="body-sm" role="alert" className="text-destructive">{rateError}</Typography>}
          </div>}
        </> : <>
          <AccountSelect key="account" label="Account" placeholder="Choose an account" accountOptions={accountOptions} disabled={pending} value={selectedAccount ?? null} onChange={setAccountId} />
          <div className="flex flex-col gap-2">
            <Typography as="label" variant="label-md" htmlFor={formId + "-category"}>Category</Typography>
            <SearchableCategorySelect
              key={transactionType}
              id={formId + "-category"}
              type={transactionType}
              disabled={pending}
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
            aria-invalid={amountTooLarge}
            aria-describedby={amountTooLarge ? formId + "-amount-error" : undefined}
          />
          {amountTooLarge && <Typography id={formId + "-amount-error"} variant="body-sm" role="alert" className="text-destructive">Amount must be at most 1,000,000,000.</Typography>}
          {receivedAmount !== null && destinationCurrency && <Typography variant="body-sm" className="text-muted-foreground">
            Amount received · {formatTransactionAmount(receivedAmount, destinationCurrency.code)}
          </Typography>}
        </div>
        <Typography as="label" variant="label-md" htmlFor={formId + "-date"} className="flex flex-col gap-2">Date
          <DateInput id={formId + "-date"} label="Choose transaction date" value={date} onChange={setDate} />
        </Typography>
        <Typography as="label" variant="label-md" htmlFor={formId + "-description"} className="flex flex-col gap-2">Description <Typography as="span" variant="body-sm">(optional)</Typography>
          <Textarea
            id={formId + "-description"}
            rows={3}
            maxLength={maxDescriptionLength}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="For example: Weekly groceries"
            aria-invalid={Boolean(descriptionError)}
            aria-describedby={descriptionError ? formId + "-description-error" : undefined}
          />
          {descriptionError && <Typography id={formId + "-description-error"} as="span" variant="body-sm" role="alert" className="text-destructive">{descriptionError}</Typography>}
        </Typography>
        {saveError && <Typography variant="body-sm" role="alert" className="text-destructive">{saveError}</Typography>}
        <div className="flex flex-wrap justify-end gap-3 pt-2">
          <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
          <Button type="submit" disabled={pending || !hasSelection || amountTooLarge || Boolean(rateError) || Boolean(ratePair && !exchangeRate)}>
            {pending ? "Adding…" : "Add transaction"}
          </Button>
        </div>
      </fieldset>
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
  disabled,
  excludedId,
  value,
  onChange,
}: {
  label: string;
  placeholder: string;
  accountOptions: TransactionAccountOptions;
  disabled: boolean;
  excludedId?: string;
  value: TransactionAccount | null;
  onChange: (value: string) => void;
}) {
  const id = useId();
  const searchInput = useRef<HTMLInputElement>(null);
  const [inputValue, setInputValue] = useState("");
  const search = inputValue.trim().toLowerCase();
  const items = accounts.filter((account) => account.id !== excludedId
    && accountLabel(account).toLowerCase().includes(search));

  return <div className="flex flex-col gap-2">
    <Typography as="label" variant="label-md" htmlFor={id}>{label}</Typography>
    <Combobox
      items={items}
      disabled={disabled}
      value={value}
      onValueChange={(account) => { if (account) onChange(account.id); }}
      inputValue={inputValue}
      onInputValueChange={setInputValue}
      onOpenChange={(open) => { if (!open) setInputValue(""); }}
      filter={null}
      itemToStringLabel={accountLabel}
      itemToStringValue={(account) => account.id}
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
