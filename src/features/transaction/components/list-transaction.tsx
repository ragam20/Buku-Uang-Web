import { useRef, useState, type RefObject } from "react";
import { useMutation } from "@tanstack/react-query";
import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight, EllipsisVertical, ReceiptText, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { PaginationControls } from "@/components/pagination-controls";
import { Typography } from "@/components/ui/typography";
import { isSupportedCurrencyCode } from "@/config/currencies";
import { useAuthStore } from "@/lib/stores/auth.store";
import { ApiErrorResponse } from "@/types/api-response";
import type { ListedTransaction } from "@/types/response";
import { deleteTransaction } from "../api/delete-transaction";
import { formatTransactionAmount } from "../format-transaction-amount";
import { EditTransaction } from "./edit-transaction";
import type { TransactionAccountOptions } from "./transaction-form";

const transactionIcons = {
  income: ArrowDownLeft,
  expense: ArrowUpRight,
  transfer: ArrowLeftRight,
  balance_adjustment: SlidersHorizontal,
};

const pageSize = 5;
const transactionDateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const exchangeRateWholeFormatter = new Intl.NumberFormat("id-ID");

type ListTransactionProps = {
  transactions: ListedTransaction[];
  accountOptions: TransactionAccountOptions;
  sessionVersion: number;
  isFiltered: boolean;
  heading: RefObject<HTMLHeadingElement | null>;
  revealedTransactionId?: string;
  onPageChange: () => void;
  onDeleted: (date: string, id: string) => void;
  onUpdated: (id: string, previousDate: string, date: string) => void;
};

export function ListTransaction({ transactions, accountOptions, sessionVersion, isFiltered, heading, revealedTransactionId, onPageChange, onDeleted, onUpdated }: ListTransactionProps) {
  const [page, setPage] = useState(1);
  const [editTarget, setEditTarget] = useState<{ transaction: ListedTransaction; draftKey: number } | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ListedTransaction | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const cancelButton = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef<HTMLButtonElement | null>(null);
  const editReturnFocus = useRef<HTMLButtonElement | null>(null);
  const submitting = useRef(false);
  const deletion = useMutation({
    mutationFn: (transaction: ListedTransaction) => deleteTransaction(transaction.id),
    networkMode: "always",
    retry: false,
    onSuccess: ({ id }, transaction) => {
      submitting.current = false;
      if (useAuthStore.getState().sessionVersion !== sessionVersion) return;

      returnFocus.current = null;
      setDeleteOpen(false);
      onDeleted(transaction.transactionDate, id);
    },
    onError: () => { submitting.current = false; },
  });
  const totalPages = Math.ceil(transactions.length / pageSize);
  const revealedIndex = revealedTransactionId ? transactions.findIndex(({ id }) => id === revealedTransactionId) : -1;
  const currentPage = revealedIndex >= 0 ? Math.floor(revealedIndex / pageSize) + 1 : Math.min(page, Math.max(1, totalPages));
  const paginatedTransactions = transactions.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const openEdit = (transaction: ListedTransaction, trigger: HTMLButtonElement | null) => {
    editReturnFocus.current = trigger;
    setEditTarget((previous) => ({ transaction, draftKey: (previous?.draftKey ?? 0) + 1 }));
    setEditOpen(true);
  };

  const openDelete = (transaction: ListedTransaction, trigger: HTMLButtonElement | null) => {
    deletion.reset();
    returnFocus.current = trigger;
    setDeleteTarget(transaction);
    setDeleteOpen(true);
  };

  const closeDelete = () => {
    if (!submitting.current) setDeleteOpen(false);
  };

  const confirmDelete = () => {
    if (!deleteTarget || submitting.current || useAuthStore.getState().sessionVersion !== sessionVersion) return;
    submitting.current = true;
    deletion.mutate(deleteTarget);
  };

  const deleteError = deletion.error instanceof ApiErrorResponse && deletion.error.httpStatus !== undefined
    ? deletion.error.message || "Could not delete the transaction. Try again."
    : "Could not confirm whether the transaction was deleted. Refresh the list before trying again.";

  return (
    <>
      {transactions.length ? <ul className="divide-y divide-ink/20 border-t border-ink/20">
        {paginatedTransactions.map((transaction) => (
          <TransactionRow key={transaction.id} transaction={transaction} onEdit={openEdit} onDelete={openDelete} />
        ))}
      </ul> : <div className="grid justify-items-center gap-3 border-t border-ink/20 py-8 text-center">
        <ReceiptText className="size-8 text-muted-foreground" aria-hidden="true" />
        <Typography as="p" variant="label-lg">
          {isFiltered ? "No transactions match your filters" : "No transactions added for this date"}
        </Typography>
      </div>}
      <PaginationControls currentPage={currentPage} totalPages={totalPages} onPageChange={(nextPage) => {
        onPageChange();
        setPage(nextPage);
      }} />
      {editTarget && <EditTransaction
        key={editTarget.draftKey}
        transaction={editTarget.transaction}
        accountOptions={accountOptions}
        sessionVersion={sessionVersion}
        open={editOpen}
        onClose={() => setEditOpen(false)}
        onUpdated={onUpdated}
        finalFocus={() => editReturnFocus.current?.isConnected ? editReturnFocus.current : heading.current}
      />}
      <Dialog open={deleteOpen} onOpenChange={(open) => { if (!open) closeDelete(); }}>
        <DialogContent
          initialFocus={cancelButton}
          finalFocus={() => returnFocus.current?.isConnected ? returnFocus.current : heading.current}
          showCloseButton={!deletion.isPending}
          aria-busy={deletion.isPending}
        >
          <DialogTitle>Delete transaction?</DialogTitle>
          <DialogDescription className="wrap-break-word">
            Permanently delete <strong>{deleteTarget?.name}</strong>? This reverses its effect on any linked accounts that are still active.
          </DialogDescription>
          {deletion.isError && (
            <Typography as="p" variant="body-sm" role="alert" className="text-destructive">{deleteError}</Typography>
          )}
          <div className="flex flex-wrap justify-end gap-3">
            <Button ref={cancelButton} type="button" variant="outline" onClick={closeDelete} disabled={deletion.isPending}>Cancel</Button>
            <Button type="button" variant="destructive" onClick={confirmDelete} disabled={deletion.isPending}>
              {deletion.isPending ? "Deleting…" : "Delete"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

function TransactionRow({ transaction, onEdit, onDelete }: {
  transaction: ListedTransaction;
  onEdit: (transaction: ListedTransaction, trigger: HTMLButtonElement | null) => void;
  onDelete: (transaction: ListedTransaction, trigger: HTMLButtonElement | null) => void;
}) {
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const openedFromMenu = useRef(false);
  const isTransfer = transaction.type === "transfer";
  const isBalanceAdjustment = transaction.type === "balance_adjustment";
  const accountName = transaction.account?.name;
  const typeLabel = isBalanceAdjustment ? "Balance adjustment" : transaction.type;
  const details = isBalanceAdjustment
    ? [typeLabel, accountName].filter(Boolean).join(" · ")
    : isTransfer
      ? `${transaction.sourceAccount?.name ?? "Account"} → ${transaction.destinationAccount?.name ?? "Account"}`
      : `${transaction.category?.name ?? "Category"} · ${accountName ?? "Account"}`;
  const currencyCode = (isTransfer ? transaction.sourceAccount : transaction.account)?.currencyCode;
  const amount = isSupportedCurrencyCode(currencyCode)
    ? formatTransactionAmount(transaction.amount, currencyCode)
    : [transaction.amount, currencyCode].filter(Boolean).join(" ");
  const TypeIcon = transactionIcons[transaction.type];
  const amountColor = transaction.type === "income" ? "text-success"
    : transaction.type === "expense" ? "text-destructive" : "text-ink";
  const amountPrefix = transaction.type === "income" ? "+" : transaction.type === "expense" ? "−" : isTransfer ? "↔\u00a0" : "";
  const detailRowClassName = isBalanceAdjustment
    ? "grid gap-1 py-3 sm:grid-cols-[auto_1fr] sm:items-baseline sm:gap-4"
    : "grid grid-cols-2 items-baseline gap-3 py-3";
  const detailLabelClassName = isBalanceAdjustment ? "text-ink" : "text-muted-foreground";
  const detailValueVariant = isBalanceAdjustment ? "body-lg" : "body-md";
  const detailValueAlignment = isBalanceAdjustment ? "sm:text-right" : "text-right";
  const detailFields = isTransfer
    ? [["Source account", transaction.sourceAccount?.name], ["Destination account", transaction.destinationAccount?.name]]
    : [["Account", accountName]];
  if (!isTransfer && !isBalanceAdjustment) detailFields.push(["Category", transaction.category?.name]);

  if (isTransfer) {
    const destinationCurrency = transaction.destinationAccount?.currencyCode;
    const { appliedExchangeRate, destinationAmount } = transaction;
    if (destinationAmount != null) {
      const received = isSupportedCurrencyCode(destinationCurrency)
        ? formatTransactionAmount(destinationAmount, destinationCurrency)
        : [destinationAmount, destinationCurrency].filter(Boolean).join(" ");
      detailFields.push(["Amount received", received]);
    }
    if (appliedExchangeRate != null) {
      const [whole, fraction = ""] = appliedExchangeRate.split(".");
      const decimals = fraction.replace(/0+$/, "");
      const formattedWhole = exchangeRateWholeFormatter.format(BigInt(whole));
      const rate = decimals ? `${formattedWhole},${decimals}` : formattedWhole;
      if (currencyCode && destinationCurrency) {
        if (currencyCode !== destinationCurrency) {
          detailFields.push(["Exchange rate", `1 ${currencyCode} = ${rate} ${destinationCurrency}`]);
        }
      } else if (rate !== "1") {
        detailFields.push(["Exchange rate", rate]);
      }
    }
  }

  return (
    <li className="flex items-center gap-2">
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger
          className="group flex min-w-0 flex-1 cursor-pointer flex-wrap items-center gap-x-3 gap-y-1 py-4 text-left focus-visible:outline-2"
          onClick={() => { openedFromMenu.current = false; }}
        >
          <span className={`hidden size-10 shrink-0 items-center justify-center border border-ink bg-background @lg:flex ${amountColor}`}>
            <TypeIcon aria-hidden="true" className="size-5" />
          </span>
          <span className="min-w-0 flex-1 basis-24">
            <Typography as="span" variant="title-md" className="block wrap-anywhere group-hover:underline group-hover:underline-offset-4">{transaction.name}</Typography>
            <Typography as="span" variant="body-sm" className="block wrap-anywhere text-muted-foreground">{details}</Typography>
            {transaction.description && <Typography as="span" variant="body-sm" className="block wrap-break-word text-muted-foreground">
              {transaction.description}
            </Typography>}
          </span>
          <Typography as="span" variant="numeric-sm" className={`ml-auto max-w-full ${amountColor}`}>
            {amountPrefix}{amount}
          </Typography>
        </DialogTrigger>
        <DropdownMenu onOpenChange={(open) => { if (open) openedFromMenu.current = false; }}>
          <DropdownMenuTrigger
            ref={menuButton}
            render={<Button variant="ghost" size="icon-sm" />}
            aria-label={`Actions for ${transaction.name}`}
          >
            <EllipsisVertical />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48 rounded-none border-2 border-ink"
            finalFocus={() => !openedFromMenu.current}
          >
            <DropdownMenuItem onClick={() => { openedFromMenu.current = true; setOpen(true); }}>
              Details
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => {
              openedFromMenu.current = true;
              onEdit(transaction, menuButton.current);
            }}>Edit</DropdownMenuItem>
            <DropdownMenuItem variant="destructive" onClick={() => {
              openedFromMenu.current = true;
              onDelete(transaction, menuButton.current);
            }}>Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <DialogContent finalFocus={() => {
          if (!openedFromMenu.current) return true;
          openedFromMenu.current = false;
          return menuButton.current;
        }}>
          <DialogTitle className="min-w-0 wrap-anywhere pr-8">
            <Typography as="span" variant="heading-sm">{transaction.name}</Typography>
          </DialogTitle>
          <div className="grid min-w-0 gap-1 border-2 border-ink bg-background p-4">
            <Typography as="p" variant={isBalanceAdjustment ? "title-sm" : "label-lg"} className={isBalanceAdjustment ? "text-ink" : "capitalize"}>{typeLabel}</Typography>
            <Typography as="p" variant={isBalanceAdjustment ? "numeric-lg" : "numeric-md"} className={`wrap-anywhere ${amountColor}`}>
              {amountPrefix}{amount}
            </Typography>
          </div>
          <dl className="-mt-2 divide-y divide-border">
            <div className={detailRowClassName}>
              <Typography as="dt" variant="label-lg" className={detailLabelClassName}>Date</Typography>
              <Typography as="dd" variant={detailValueVariant} className={detailValueAlignment}>
                <time dateTime={transaction.transactionDate}>
                  {transactionDateFormatter.format(new Date(transaction.transactionDate))}
                </time>
              </Typography>
            </div>
            {detailFields.map(([label, value]) => (
              <div key={label} className={detailRowClassName}>
                <Typography as="dt" variant="label-lg" className={detailLabelClassName}>{label}</Typography>
                <Typography as="dd" variant={label === "Amount received" || label === "Exchange rate" ? "numeric-sm" : detailValueVariant} className={`wrap-anywhere ${detailValueAlignment}`}>{value ?? "—"}</Typography>
              </div>
            ))}
            <div className="grid gap-1 pt-3">
              <Typography as="dt" variant="label-lg" className={detailLabelClassName}>Description</Typography>
              <Typography as="dd" variant={detailValueVariant} className="whitespace-pre-wrap wrap-anywhere">
                {transaction.description?.trim() ? transaction.description : "-"}
              </Typography>
            </div>
          </dl>
        </DialogContent>
      </Dialog>
    </li>
  );
}
