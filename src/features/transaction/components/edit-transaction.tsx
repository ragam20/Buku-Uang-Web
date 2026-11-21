import type { ComponentProps } from "react";
import { editDummyTransaction } from "@/lib/dummy";
import type { NewTransaction, Transaction } from "@/types/entity";
import { TransactionDialogContent } from "./transaction-form";

type EditTransactionProps = Omit<ComponentProps<typeof TransactionDialogContent>, "onSave" | "transaction"> & {
  transaction: Transaction;
  transactions: Transaction[];
  onTransactionsChange: (transactions: Transaction[], date: string) => void;
};

export function EditTransaction({ transaction, transactions, onTransactionsChange, ...formProps }: EditTransactionProps) {
  const handleEdit = (values: NewTransaction) => {
    const nextTransactions = editDummyTransaction(transactions, transaction.id, values);
    onTransactionsChange(nextTransactions, values.date);
  };

  return <TransactionDialogContent {...formProps} transaction={transaction} onSave={handleEdit} />;
}
