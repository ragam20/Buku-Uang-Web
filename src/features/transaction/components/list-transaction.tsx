import { useRef, useState } from "react";
import { EllipsisVertical } from "lucide-react";
import { PaginationControls } from "@/components/pagination-controls";
import { SpacerY } from "@/components/space";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Typography } from "@/components/ui/typography";
import { useIsMobile } from "@/hooks/use-mobile";
import type { Category, Transaction } from "@/types/entity";
import { categories } from "@/lib/dummy";
import { DeleteTransactionDialog } from "./delete-transaction-dialog";
import { EditTransaction } from "./edit-transaction";
import type { TransactionAccountOptions } from "./transaction-form";

const pageSize = 5;

type ListTransactionProps = {
  transactions: Transaction[];
  accountOptions: TransactionAccountOptions;
  date: string;
  onTransactionsChange: (transactions: Transaction[], date?: string) => void;
};

type TransactionSelection = { transaction: Transaction; title: string };
type TransactionAction = "edit" | "delete";

function getCategoriesForType(items: Category[], type: "income" | "expense"): Category[] {
  return items.flatMap((item) => [
    ...(item.type === type ? [item] : []),
    ...(item.children ? getCategoriesForType(item.children, type) : []),
  ]);
}

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function ListTransaction({ transactions, accountOptions, date, onTransactionsChange }: ListTransactionProps) {
  const isMobile = useIsMobile();
  const [currentPage, setCurrentPage] = useState(1);
  const [editing, setEditing] = useState<TransactionSelection | null>(null);
  const [deleting, setDeleting] = useState<TransactionSelection | null>(null);
  const editTrigger = useRef<HTMLButtonElement | null>(null);
  const deleteTrigger = useRef<HTMLButtonElement | null>(null);
  const listHeading = useRef<HTMLHeadingElement | null>(null);
  const dailyTransactions = transactions.filter((transaction) => transaction.date === date);
  const totalPages = Math.ceil(dailyTransactions.length / pageSize);
  const paginatedTransactions = dailyTransactions.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const findAccount = (id: string) => accountOptions.accounts.find((account) => String(account.id) === id)
    ?? accountOptions.legacyAccounts.find((account) => String(account.id) === id);

  const openEditor = (selection: TransactionSelection, trigger: HTMLButtonElement | null) => {
    editTrigger.current = trigger;
    setEditing(selection);
  };

  const requestDelete = (selection: TransactionSelection, trigger: HTMLButtonElement | null) => {
    deleteTrigger.current = trigger;
    setDeleting(selection);
  };

  const deleteDialog = deleting && (
    <DeleteTransactionDialog
      title={deleting.title}
      amount={formatRupiah(deleting.transaction.amount)}
      transactionId={deleting.transaction.id}
      transactions={transactions}
      finalFocus={() => deleteTrigger.current?.isConnected ? deleteTrigger.current : listHeading.current}
      onCancel={() => setDeleting(null)}
      onDeleted={(nextTransactions) => {
        onTransactionsChange(nextTransactions);
        deleteTrigger.current = null;
        const remainingPages = Math.ceil((dailyTransactions.length - 1) / pageSize);
        setCurrentPage((page) => Math.min(page, Math.max(1, remainingPages)));
        setDeleting(null);
        setEditing(null);
      }}
    />
  );

  return (
    <section className="border-2 border-ink bg-white px-4 py-2" aria-labelledby="transaction-list-heading">
      <div className="mb-3 flex items-center justify-between">
        <Typography as="h2" variant="heading-sm" id="transaction-list-heading" ref={listHeading} tabIndex={-1}>Transaction list</Typography>
      </div>
      {dailyTransactions.length ? <ul className="divide-y-2 divide-ink border-y-2 border-ink">
        {paginatedTransactions.map((transaction) => {
          const isTransfer = transaction.type === "transfer";
          const account = !isTransfer ? findAccount(transaction.accountId) : undefined;
          const sourceAccount = isTransfer ? findAccount(transaction.sourceAccountId) : undefined;
          const destinationAccount = isTransfer ? findAccount(transaction.destinationAccountId) : undefined;
          const categoryName = !isTransfer ? transaction.categoryName
            ?? getCategoriesForType(categories, transaction.type).find((item) => String(item.id) === transaction.categoryId)?.name
            : undefined;
          const title = transaction.description || categoryName || "Transaction";
          const selection = { transaction, title };
          return <li key={transaction.id} className="flex items-center gap-2">
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={(event) => openEditor(selection, event.currentTarget)}
              className="flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-4 py-4 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink"
            >
              <span className="min-w-0">
                <Typography as="span" variant="title-md" className="block truncate">{title}</Typography>
                <Typography as="span" variant="body-sm" className="block text-muted-foreground">{isTransfer ? `${sourceAccount?.name ?? "Account"} → ${destinationAccount?.name ?? "Account"}` : `${categoryName ?? "Category"} · ${account?.name ?? "Account"}`}</Typography>
              </span>
              <Typography as="span" variant="label-lg" className={`shrink-0 tabular-nums ${transaction.type === "income" ? "text-success" : transaction.type === "expense" ? "text-destructive" : "text-ink"}`}>
                {transaction.type === "income" ? "+" : transaction.type === "expense" ? "−" : "↔"}{formatRupiah(transaction.amount)}
              </Typography>
            </button>
            {!isMobile && <TransactionActions title={title} onAction={(action, trigger) => {
              if (action === "edit") openEditor(selection, trigger);
              else requestDelete(selection, trigger);
            }} />}
          </li>;
        })}
      </ul> : <div className="border-y-2 border-ink py-10 text-center">
        <Typography as="p" variant="label-lg">No transactions yet</Typography>
        <Typography variant="body-sm" className="mt-1 text-muted-foreground">Add a transaction for this date to see it here.</Typography>
      </div>}
      {totalPages > 1 && <SpacerY space={4} />}
      <PaginationControls currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
      <Dialog open={editing !== null} onOpenChange={(open) => {
        if (!open) setEditing(null);
      }}>
        {editing && <>
          <EditTransaction
            key={editing.transaction.id}
            accountOptions={accountOptions}
            activeDate={date}
            transaction={editing.transaction}
            transactions={transactions}
            finalFocus={editTrigger}
            onTransactionsChange={(nextTransactions, nextDate) => {
              onTransactionsChange(nextTransactions, nextDate);
              setEditing(null);
            }}
            onCancel={() => setEditing(null)}
            onDelete={(trigger) => requestDelete(editing, trigger)}
          />
          {deleteDialog}
        </>}
      </Dialog>
      {!editing && deleteDialog}
    </section>
  );
}

function TransactionActions({ title, onAction }: {
  title: string;
  onAction: (action: TransactionAction, trigger: HTMLButtonElement | null) => void;
}) {
  const menuTrigger = useRef<HTMLButtonElement | null>(null);
  const pendingAction = useRef<TransactionAction | null>(null);

  return (
    <DropdownMenu onOpenChangeComplete={(open) => {
      if (open || !pendingAction.current) return;
      const action = pendingAction.current;
      pendingAction.current = null;
      onAction(action, menuTrigger.current);
    }}>
      <DropdownMenuTrigger aria-label={`Actions for ${title}`} render={<Button ref={menuTrigger} variant="ghost" size="icon" />}>
        <EllipsisVertical aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem className="focus:bg-[#efe9de] focus:text-ink" onClick={() => { pendingAction.current = "edit"; }}>Edit</DropdownMenuItem>
        <DropdownMenuItem variant="destructive" onClick={() => { pendingAction.current = "delete"; }}>Delete</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
