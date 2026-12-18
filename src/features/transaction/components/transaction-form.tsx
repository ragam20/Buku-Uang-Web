import { useId, useRef, useState, type ComponentProps, type FormEvent } from "react";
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
import type { ListedTransaction } from "@/types/response";
import { useUser } from "@/hooks/use-user";
import { DateInput } from "@/components/date-input";
import { isSupportedCurrencyCode, supportedCurrencies, type CurrencyCode } from "@/config/currencies";
import type { CreateTransactionInput } from "../api/create-transaction";
import type { UpdateTransactionInput } from "../api/update-transaction";
import { getExchangeRate } from "../api/get-exchange-rate";
import { formatTransactionAmount } from "../format-transaction-amount";
import { calculateConvertedAmount, calculateReceivedAmount, parseExchangeRate } from "../transfer-conversion";

type TransactionAccount = Pick<AccountRecord, "id" | "name" | "currency">;

export type TransactionAccountOptions = {
  accounts: TransactionAccount[];
  loading: boolean;
  loadError: string | null;
  retry: () => void;
};

export type TransactionSubmission = {
  input: CreateTransactionInput;
};

type TransactionFormProps = {
  accountOptions: TransactionAccountOptions;
  sessionVersion: number;
  pending: boolean;
  saveError: string | null;
  onCancel: () => void;
} & (
  | { transaction?: undefined; activeDate: string; onSave: (submission: TransactionSubmission) => void }
  | { transaction: ListedTransaction; onSave: (input: UpdateTransactionInput) => void }
);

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

function normalizeAmount(amount: string) {
  const [whole, fraction = ""] = amount.split(".");
  const integer = whole.replace(/^0+/, "") || "0";
  const decimals = fraction.replace(/0+$/, "");
  return decimals ? `${integer}.${decimals}` : integer;
}

export function TransactionDialogContent({ finalFocus, ...props }: TransactionFormProps & {
  finalFocus?: ComponentProps<typeof DialogContent>["finalFocus"];
}) {
  return (
    <DialogContent showCloseButton={!props.pending} finalFocus={finalFocus}>
      <TransactionForm {...props} />
    </DialogContent>
  );
}

function TransactionForm(props: TransactionFormProps) {
  const { accountOptions, sessionVersion, pending, saveError, onCancel, transaction } = props;
  const formId = useId();
  const { accounts } = accountOptions;
  const firstAccountId = accounts[0]?.id ?? null;
  const [createType, setCreateType] = useState<CreateTransactionInput["type"]>("expense");
  const transactionType = transaction?.type ?? createType;
  const [name, setName] = useState(transaction?.name ?? "");
  const [showNameError, setShowNameError] = useState(false);
  const [accountId, setAccountId] = useState(transaction ? transaction.account?.id ?? null : firstAccountId);
  const [sourceAccountId, setSourceAccountId] = useState(transaction ? transaction.sourceAccount?.id ?? null : firstAccountId);
  const [destinationAccountId, setDestinationAccountId] = useState(transaction?.destinationAccount?.id ?? null);
  const [rateDraft, setRateDraft] = useState<{ pair: string; value: string } | null>(null);
  const [category, setCategory] = useState<CategoryOption | null>(() => transaction?.category
    ? { value: transaction.category.id, label: transaction.category.name } : null);
  const originalAmount = transaction ? normalizeAmount(transaction.amount) : "";
  const [amount, setAmount] = useState(originalAmount);
  const [showCreateAmountError, setShowCreateAmountError] = useState(false);
  const [amountCurrencyCode, setAmountCurrencyCode] = useState<CurrencyCode>();
  const [date, setDate] = useState(props.transaction ? props.transaction.transactionDate : props.activeDate);
  const [description, setDescription] = useState(transaction?.description ?? "");

  if (!transaction && firstAccountId !== null) {
    if (accountId === null) setAccountId(firstAccountId);
    if (sourceAccountId === null) setSourceAccountId(firstAccountId);
  }
  const selectedAccount = accounts.find(({ id }) => id === accountId);
  const sourceAccount = accounts.find(({ id }) => id === sourceAccountId);
  const destinationAccount = accounts.find(({ id }) => id === destinationAccountId);
  const isTransfer = transactionType === "transfer";
  const isIncomeExpense = transactionType === "income" || transactionType === "expense";
  const { data: user, isPending: userPending } = useUser();
  const baseCurrency = supportedCurrencies.find(({ code }) => code === user?.settings[0]?.baseCurrency);
  const isBalanceAdjustment = transactionType === "balance_adjustment";
  const textFieldLabelVariant = isBalanceAdjustment ? "label-lg" : "label-md";
  const originalAccount = isTransfer ? transaction?.sourceAccount : transaction?.account;
  const amountAccount = isTransfer ? sourceAccount : selectedAccount;
  const currencyCode = amountAccount?.currency.code ?? originalAccount?.currencyCode;
  const currency = supportedCurrencies.find(({ code }) => code === currencyCode);
  const financialLocked = Boolean(transaction && (!originalAccount || (isTransfer && !transaction.destinationAccount)));
  if (!transaction && currency?.code !== amountCurrencyCode) {
    setAmountCurrencyCode(currency?.code);
    setAmount("");
    setShowCreateAmountError(false);
  }

  const destinationCurrency = supportedCurrencies.find(({ code }) => code === destinationAccount?.currency.code);
  const validTransfer = sourceAccount && destinationAccount && sourceAccount.id !== destinationAccount.id;
  const hasSelection = isTransfer ? validTransfer : selectedAccount && category;
  const today = transaction ? new Date().toISOString().slice(0, 10) : localDateString(new Date());
  const trimmedName = name.trim();
  const nameError = showNameError && (!trimmedName ? "Enter a transaction name"
    : trimmedName.length > maxNameLength ? "Use 100 characters or fewer"
    : trimmedName.includes("\0") ? "Name must not contain null characters" : null);
  const trimmedDescription = description.trim();
  const descriptionError = trimmedDescription.includes("\0") ? "Description must not contain null characters" : null;
  const numericAmount = Number(amount);
  const normalizedAmount = normalizeAmount(amount);
  const accountCurrencyChanged = Boolean(transaction && !isTransfer && currencyCode !== originalAccount?.currencyCode);
  const patchAmount = !financialLocked && (normalizedAmount !== originalAmount || accountCurrencyChanged);
  const amountTooLarge = (!transaction || patchAmount) && numericAmount > maxAmount;
  const validAmount = numericAmount > 0 && !amountTooLarge;
  const editCurrency = transaction && currency ? {
    ...currency,
    decimalPlaces: isTransfer || accountCurrencyChanged
      ? Math.min(4, amountAccount?.currency.decimalPlaces ?? currency.decimalPlaces) : 4,
  } : undefined;
  const decimalAmount = amount.replace(/^0+(?=\d)/, "");
  const dateChanged = Boolean(transaction && date !== transaction.transactionDate);
  const dateError = dateChanged && (!date || date.startsWith("0000-") || date > today);

  const changes: UpdateTransactionInput = {};
  if (transaction) {
    if (trimmedName !== transaction.name.trim()) changes.name = trimmedName;
    if (description !== (transaction.description ?? "") && (trimmedDescription || null) !== transaction.description) {
      changes.description = trimmedDescription || null;
    }
    if (!isBalanceAdjustment && dateChanged) changes.date = date;
    if (!isBalanceAdjustment && !isTransfer && (category?.value ?? null) !== (transaction.category?.id ?? null)) {
      changes.categoryId = category?.value ?? null;
    }
    if (!isBalanceAdjustment && !financialLocked) {
      if (isTransfer) {
        if (sourceAccountId && sourceAccountId !== transaction.sourceAccount?.id) changes.sourceAccountId = sourceAccountId;
        if (destinationAccountId && destinationAccountId !== transaction.destinationAccount?.id) changes.destinationAccountId = destinationAccountId;
      } else if (accountId && accountId !== transaction.account?.id) {
        changes.accountId = accountId;
      }
      if (patchAmount && amount) changes.amount = normalizedAmount;
    }
  }

  const incompleteTransfer = isTransfer && !financialLocked && (!sourceAccountId || !destinationAccountId || sourceAccountId === destinationAccountId);
  const checkEditAmount = Boolean(transaction) && !isBalanceAdjustment && (patchAmount || changes.sourceAccountId !== undefined);
  const amountPrecisionError = Boolean(checkEditAmount && editCurrency
    && (normalizedAmount.split(".")[1]?.length ?? 0) > editCurrency.decimalPlaces);
  const invalidEditAmount = checkEditAmount && (!validAmount || amountPrecisionError);
  const showPositiveAmountError = transaction
    ? invalidEditAmount && (!accountCurrencyChanged || Boolean(amount))
    : showCreateAmountError && !validAmount;
  const amountError = amountTooLarge ? "Amount must be at most 1,000,000,000."
    : amountPrecisionError ? "Amount exceeds the account currency precision."
    : showPositiveAmountError ? "Enter an amount greater than zero." : null;
  const rateTarget = isTransfer ? destinationCurrency : baseCurrency;
  const canEditRate = isTransfer ? !transaction && validTransfer : isIncomeExpense && !financialLocked;
  const ratePair = canEditRate && currency && rateTarget && currency.code !== rateTarget.code
    ? { base: currency.code, quote: rateTarget.code } : null;
  const pairKey = ratePair && `${isTransfer ? "transfer" : "transaction"}:${ratePair.base}/${ratePair.quote}`;
  if (rateDraft && rateDraft.pair !== pairKey) setRateDraft(null);

  const rateQuery = useQuery({
    queryKey: ["exchange-rates", sessionVersion, ratePair?.base, ratePair?.quote],
    queryFn: ratePair ? ({ signal }) => getExchangeRate(ratePair.base, ratePair.quote, signal) : skipToken,
    networkMode: "always",
    ...(isIncomeExpense ? { staleTime: 0 } : {}),
  });
  const referenceRate = rateQuery.data;
  const savedRate = ratePair && transaction && !accountCurrencyChanged
    && transaction.exchangeRateCurrency === ratePair.quote && transaction.appliedExchangeRate
    ? parseExchangeRate(transaction.appliedExchangeRate) : null;
  const activeRateDraft = rateDraft?.pair === pairKey ? rateDraft : null;
  const rateValue = activeRateDraft?.value ?? savedRate ?? referenceRate ?? "";
  const parsedRate = ratePair ? parseExchangeRate(rateValue) : null;
  const exchangeRate = parsedRate && !isTransfer ? normalizeAmount(parsedRate) : parsedRate;
  const rateRequired = Boolean(ratePair && (!transaction || accountCurrencyChanged || activeRateDraft));
  const missingCurrency = isIncomeExpense && (!transaction || accountCurrencyChanged) && !baseCurrency;
  const receivedAmount = isTransfer && exchangeRate && validAmount && destinationCurrency
    ? calculateReceivedAmount(decimalAmount, exchangeRate, destinationCurrency.decimalPlaces) : null;
  const convertedAmount = isIncomeExpense && exchangeRate && validAmount && baseCurrency
    ? calculateConvertedAmount(decimalAmount, exchangeRate, baseCurrency.decimalPlaces) : null;
  const rateError = ratePair && (rateValue.trim() && !exchangeRate
    ? "Enter a positive rate with up to 15 whole digits and 18 decimal places."
    : isTransfer && exchangeRate && validAmount && receivedAmount === null ? "The amount received is too small or too large."
    : !isTransfer && rateRequired && !exchangeRate && (activeRateDraft || !rateQuery.isPending)
      ? "Enter a positive exchange rate." : null);
  if (transaction && rateRequired && exchangeRate
    && (accountCurrencyChanged || !savedRate || normalizeAmount(savedRate) !== exchangeRate)) {
    changes.exchangeRate = exchangeRate;
  }
  const canSaveEdit = Object.keys(changes).length > 0 && !incompleteTransfer && !dateError && !invalidEditAmount
    && !missingCurrency && (!rateRequired || Boolean(exchangeRate));

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return;
    if (!trimmedName || trimmedName.length > maxNameLength || trimmedName.includes("\0")) {
      setShowNameError(true);
      return;
    }
    if (descriptionError || trimmedDescription.length > maxDescriptionLength) return;
    if (props.transaction) {
      if (canSaveEdit) props.onSave(changes);
      return;
    }
    if (!currency || !date || date > today || !validAmount || missingCurrency || (rateRequired && !exchangeRate)) return;

    const common = { name: trimmedName, date, ...(trimmedDescription ? { description: trimmedDescription } : {}) };
    if (createType === "transfer") {
      if (!validTransfer || (ratePair && (!exchangeRate || receivedAmount === null))) return;

      props.onSave({
        input: {
          ...common,
          type: createType,
          sourceAccountId: sourceAccount.id,
          destinationAccountId: destinationAccount.id,
          amount: decimalAmount,
          ...(exchangeRate ? { exchangeRate } : {}),
        },
      });
    } else if (selectedAccount && category) {
      props.onSave({
        input: { ...common, type: createType, accountId: selectedAccount.id, categoryId: category.value, amount: numericAmount, ...(exchangeRate ? { exchangeRate } : {}) },
      });
    }
  };

  const exchangeRateField = (ratePair && pairKey && <div className="flex flex-col gap-2">
    <Typography as="label" variant="label-md" htmlFor={formId + "-exchange-rate"}>Exchange rate</Typography>
    <div className="flex items-center gap-2">
      <Input
        id={formId + "-exchange-rate"}
        className="min-w-0 tabular-nums"
        inputMode="decimal"
        value={rateValue}
        onChange={(event) => setRateDraft({ pair: pairKey, value: event.target.value })}
        aria-required={rateRequired}
        aria-invalid={Boolean(rateError)}
        aria-describedby={`${formId}-rate-reference${rateError ? ` ${formId}-rate-error` : ""}`}
      />
      <Button type="button" variant="outline" disabled={!referenceRate || (!activeRateDraft && (!savedRate || savedRate === referenceRate))}
        onClick={() => setRateDraft(transaction && referenceRate ? { pair: pairKey, value: referenceRate } : null)}>Reset</Button>
    </div>
    <Typography id={formId + "-rate-reference"} variant="body-sm" className="text-muted-foreground">
      {isTransfer ? `${ratePair.base} → ${ratePair.quote}` : `1 ${ratePair.base} in ${ratePair.quote}`}
      {referenceRate && ` · Suggested rate · 1 ${ratePair.base} ≈ ${referenceRate} ${ratePair.quote}`}
      {!referenceRate && (rateQuery.isPending ? " · Loading suggested rate…" : " · Suggested rate unavailable. Enter a rate manually.")}
    </Typography>
    {rateError && <Typography id={formId + "-rate-error"} variant="body-sm" role="alert" className="text-destructive">{rateError}</Typography>}
  </div>);

  return (
    <form onSubmit={handleSubmit} className="pt-2" aria-busy={pending}>
      <fieldset disabled={pending} className={isBalanceAdjustment ? "min-w-0 space-y-5" : "min-w-0 space-y-4"}>
        <DialogTitle className={isBalanceAdjustment ? "pr-8" : undefined}>
          <Typography as="span" variant={isBalanceAdjustment ? "heading-md" : "title-md"}>
            {isBalanceAdjustment ? "Edit balance adjustment" : transaction ? "Edit transaction" : "Add new transaction"}
          </Typography>
        </DialogTitle>
        {transaction?.type === "balance_adjustment" && <div className="grid min-w-0 gap-1 border-2 border-ink bg-background p-4">
          <Typography as="p" variant="label-lg" className="text-ink">Adjustment amount</Typography>
          <Typography as="p" variant="numeric-lg" className="wrap-anywhere text-ink">
            {isSupportedCurrencyCode(currencyCode)
              ? formatTransactionAmount(transaction.amount, currencyCode)
              : [transaction.amount, currencyCode].filter(Boolean).join(" ")}
          </Typography>
          {originalAccount && <Typography as="p" variant="body-lg" className="wrap-anywhere">{originalAccount.name}</Typography>}
        </div>}
        {transaction && !isBalanceAdjustment && <div className="flex flex-col gap-2">
          <Typography as="span" variant="label-md">Transaction type</Typography>
          <Typography as="span" variant="body-md">{transactionTypes.find(({ value }) => value === transactionType)?.label}</Typography>
        </div>}
        {!transaction && <Typography as="label" variant="label-md" className="flex flex-col gap-2">Transaction type
          <Select disabled={pending} value={transactionType} items={transactionTypes} onValueChange={(value) => {
            if (value === transactionType || (value !== "income" && value !== "expense" && value !== "transfer")) return;
            setCreateType(value);
            setCategory(null);
          }}>
            <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
            <SelectContent>
              {transactionTypes.map(({ label, value }) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
            </SelectContent>
          </Select>
        </Typography>}
        <div className="flex flex-col gap-2">
          <Typography as="label" variant={textFieldLabelVariant} htmlFor={formId + "-name"}>Transaction name</Typography>
          <Input
            id={formId + "-name"}
            className={isBalanceAdjustment ? "text-lg/7" : undefined}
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
        {isTransfer && <>
          <AccountSelect key="source" label="Source account" placeholder="Choose source account" accountOptions={accountOptions} disabled={pending || financialLocked} value={sourceAccount ?? null} fallbackLabel={sourceAccountId === transaction?.sourceAccount?.id ? transaction?.sourceAccount?.name : undefined} onChange={(value) => {
            setSourceAccountId(value);
            if (value === destinationAccountId) setDestinationAccountId(null);
          }} />
          <AccountSelect label="Destination account" placeholder="Choose destination account" accountOptions={accountOptions} disabled={pending || financialLocked} excludedId={sourceAccountId ?? undefined} value={destinationAccount ?? null} fallbackLabel={destinationAccountId === transaction?.destinationAccount?.id ? transaction?.destinationAccount?.name : undefined} onChange={setDestinationAccountId} />
          {exchangeRateField}
        </>}
        {(transactionType === "income" || transactionType === "expense") && <>
          <AccountSelect key="account" label="Account" placeholder="Choose an account" accountOptions={accountOptions} disabled={pending || financialLocked} value={selectedAccount ?? null} fallbackLabel={accountId === transaction?.account?.id ? transaction?.account?.name : undefined} onChange={(value) => {
            const nextCurrency = accounts.find(({ id }) => id === value)?.currency.code;
            if (transaction && nextCurrency !== currencyCode) {
              setAmount(nextCurrency === originalAccount?.currencyCode ? originalAmount : "");
            }
            setAccountId(value);
          }} />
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
            {transaction && category && <Button type="button" variant="ghost" size="sm" className="self-start" onClick={() => setCategory(null)}>Clear category</Button>}
          </div>
        </>}
        {!isBalanceAdjustment && <div className="flex flex-col gap-2">
          <Typography as="label" variant="label-md" htmlFor={formId + "-amount"}>Amount</Typography>
          <CurrencyInput
            id={formId + "-amount"}
            currencyCode={currency?.code}
            currency={editCurrency}
            value={amount}
            onValueChange={(value) => {
              setAmount(value);
              if (Number(value) > 0) setShowCreateAmountError(false);
            }}
            placeholder="0"
            pattern={transaction ? undefined : "[0-9.,]*[1-9][0-9.,]*"}
            required={!transaction}
            onInvalid={transaction ? undefined : (event) => {
              event.preventDefault();
              setShowCreateAmountError(true);
              const input = event.currentTarget;
              if (input.form?.querySelector("input:invalid") === input) input.focus();
            }}
            disabled={financialLocked}
            aria-invalid={Boolean(amountError)}
            aria-describedby={amountError ? formId + "-amount-error" : undefined}
          />
          {amountError && <Typography id={formId + "-amount-error"} variant="body-sm" role="alert" className="text-destructive">{amountError}</Typography>}
          {accountCurrencyChanged && <Typography variant="body-sm" className="text-muted-foreground">Enter the amount in {currencyCode}.</Typography>}
          {financialLocked && <Typography variant="body-sm" className="text-muted-foreground">A linked account is unavailable. Account and amount fields are locked.</Typography>}
          {receivedAmount !== null && destinationCurrency && <Typography variant="body-sm" className="text-muted-foreground">
            Amount received · {formatTransactionAmount(receivedAmount, destinationCurrency.code)}
          </Typography>}
        </div>}
        {isIncomeExpense && exchangeRateField}
        {convertedAmount !== null && baseCurrency && <Typography variant="body-sm" className="text-muted-foreground">
          Converted amount · {formatTransactionAmount(convertedAmount, baseCurrency.code)}
        </Typography>}
        {missingCurrency && <Typography variant="body-sm" role="status" className="text-muted-foreground">
          {userPending ? "Loading profile currency…" : "Profile currency is unavailable."}
        </Typography>}
        {!isBalanceAdjustment && <Typography as="label" variant="label-md" htmlFor={formId + "-date"} className="flex flex-col gap-2">Date
          <DateInput id={formId + "-date"} label="Choose transaction date" value={date} onChange={setDate} maxDate={transaction ? today : undefined} />
          {dateError && <Typography as="span" variant="body-sm" role="alert" className="text-destructive">Choose a valid date up to today (UTC).</Typography>}
        </Typography>}
        <Typography as="label" variant={textFieldLabelVariant} htmlFor={formId + "-description"} className="flex flex-col gap-2">
          <span className={isBalanceAdjustment ? undefined : "contents"}>
            Description <Typography as="span" variant={isBalanceAdjustment ? "body-md" : "body-sm"}>(optional)</Typography>
          </span>
          <Textarea
            id={formId + "-description"}
            className={isBalanceAdjustment ? "border-ink text-lg/7 md:text-lg/7" : undefined}
            rows={3}
            maxLength={maxDescriptionLength}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder={isBalanceAdjustment ? "For example, reconciled with bank statement" : "For example: Weekly groceries"}
            aria-invalid={Boolean(descriptionError)}
            aria-describedby={descriptionError ? formId + "-description-error" : undefined}
          />
          {descriptionError && <Typography id={formId + "-description-error"} as="span" variant="body-sm" role="alert" className="text-destructive">{descriptionError}</Typography>}
        </Typography>
        {saveError && <Typography variant="body-sm" role="alert" className="text-destructive">{saveError}</Typography>}
        <div className="flex flex-wrap justify-end gap-3 pt-2">
          <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
          <Button type="submit" disabled={pending || (transaction ? !canSaveEdit : !hasSelection || missingCurrency || amountTooLarge || Boolean(rateError) || Boolean(ratePair && !exchangeRate))}>
            {transaction ? (pending ? "Saving…" : "Save changes") : (pending ? "Adding…" : "Add transaction")}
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
  fallbackLabel,
  value,
  onChange,
}: {
  label: string;
  placeholder: string;
  accountOptions: TransactionAccountOptions;
  disabled: boolean;
  excludedId?: string;
  fallbackLabel?: string;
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
        <span className="truncate">{value ? accountLabel(value) : fallbackLabel ?? placeholder}</span>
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
