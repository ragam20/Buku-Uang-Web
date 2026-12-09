import { useRef, useState } from "react";
import { EllipsisVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { PaginationControls } from "@/components/pagination-controls";
import { SpacerY } from "@/components/space";
import { Typography } from "@/components/ui/typography";
import { isSupportedCurrencyCode } from "@/config/currencies";
import type { ListedTransaction } from "@/types/response";
import { formatTransactionAmount } from "../format-transaction-amount";

const pageSize = 5;
const transactionDateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

type ListTransactionProps = {
  transactions: ListedTransaction[];
};

export function ListTransaction({ transactions }: ListTransactionProps) {
  const [page, setPage] = useState(1);
  const totalPages = Math.ceil(transactions.length / pageSize);
  const currentPage = Math.min(page, Math.max(1, totalPages));
  const paginatedTransactions = transactions.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <section className="border-2 border-ink bg-white px-4 py-2" aria-labelledby="transaction-list-heading">
      <div className="mb-3 flex items-center justify-between">
        <Typography as="h2" variant="heading-sm" id="transaction-list-heading">Transaction list</Typography>
      </div>
      {transactions.length ? <ul className="divide-y-2 divide-ink border-y-2 border-ink">
        {paginatedTransactions.map((transaction) => (
          <TransactionRow key={transaction.id} transaction={transaction} />
        ))}
      </ul> : <div className="border-y-2 border-ink py-10 text-center">
        <Typography as="p" variant="label-lg">No transactions added for this date</Typography>
      </div>}
      {totalPages > 1 && <SpacerY space={4} />}
      <PaginationControls currentPage={currentPage} totalPages={totalPages} onPageChange={setPage} />
    </section>
  );
}

function TransactionRow({ transaction }: { transaction: ListedTransaction }) {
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
  const amountColor = transaction.type === "income" ? "text-success"
    : transaction.type === "expense" ? "text-destructive" : "text-ink";
  const amountPrefix = transaction.type === "income" ? "+" : transaction.type === "expense" ? "−" : isTransfer ? "↔\u00a0" : "";
  const accountFields = isTransfer
    ? [["Source account", transaction.sourceAccount?.name], ["Destination account", transaction.destinationAccount?.name]]
    : [["Account", accountName]];
  if (!isTransfer && !isBalanceAdjustment) accountFields.push(["Category", transaction.category?.name]);

  return (
    <li className="flex items-center gap-2">
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger
          className="flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-2 py-4 text-left focus-visible:outline-2"
          onClick={() => { openedFromMenu.current = false; }}
        >
          <span className="min-w-0">
            <Typography as="span" variant="title-md" className="block truncate">{transaction.name}</Typography>
            <Typography as="span" variant="body-sm" className="block text-muted-foreground">{details}</Typography>
            {transaction.description && <Typography as="span" variant="body-sm" className="block wrap-break-word text-muted-foreground">
              {transaction.description}
            </Typography>}
          </span>
          <Typography as="span" variant="label-lg" className={`shrink-0 tabular-nums ${amountColor}`}>
            {amountPrefix}{amount}
          </Typography>
        </DialogTrigger>
        <DropdownMenu>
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
            <DropdownMenuItem>Edit</DropdownMenuItem>
            <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
            <p className="px-1.5 py-1 text-xs text-muted-foreground">Editing and deletion are currently unavailable.</p>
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
            <Typography as="p" variant="label-lg" className={isBalanceAdjustment ? undefined : "capitalize"}>{typeLabel}</Typography>
            <Typography as="p" variant="numeric-md" className={`wrap-anywhere ${amountColor}`}>
              {amountPrefix}{amount}
            </Typography>
          </div>
          <dl className="-mt-2 divide-y divide-border">
            <div className="grid grid-cols-2 items-baseline gap-3 py-3">
              <Typography as="dt" variant="label-lg" className="text-muted-foreground">Date</Typography>
              <Typography as="dd" variant="body-md" className="text-right">
                <time dateTime={transaction.transactionDate}>
                  {transactionDateFormatter.format(new Date(transaction.transactionDate))}
                </time>
              </Typography>
            </div>
            {accountFields.map(([label, value]) => (
              <div key={label} className="grid grid-cols-2 items-baseline gap-3 py-3">
                <Typography as="dt" variant="label-lg" className="text-muted-foreground">{label}</Typography>
                <Typography as="dd" variant="body-md" className="wrap-anywhere text-right">{value ?? "—"}</Typography>
              </div>
            ))}
            <div className="grid gap-1 pt-3">
              <Typography as="dt" variant="label-lg" className="text-muted-foreground">Description</Typography>
              <Typography as="dd" variant="body-md" className="whitespace-pre-wrap wrap-anywhere">
                {transaction.description?.trim() ? transaction.description : "-"}
              </Typography>
            </div>
          </dl>
        </DialogContent>
      </Dialog>
    </li>
  );
}
