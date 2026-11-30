import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { addDummyTransaction } from "@/lib/dummy";
import type { NewTransaction, Transaction } from "@/types/entity";
import { TransactionDialogContent, type TransactionAccountOptions } from "./transaction-form";

type AddTransactionProps = {
  accountOptions: TransactionAccountOptions;
  activeDate: string;
  transactions: Transaction[];
  onTransactionsChange: (transactions: Transaction[], date: string) => void;
};

export function AddTransaction({ accountOptions, activeDate, transactions, onTransactionsChange }: AddTransactionProps) {
  const [open, setOpen] = useState(false);

  const handleAdd = (values: NewTransaction) => {
    const nextTransactions = addDummyTransaction(transactions, values);
    onTransactionsChange(nextTransactions, values.date);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button className="w-full sm:w-fit" />}><Plus size={18} /> Add Transaction</DialogTrigger>
      <TransactionDialogContent
        accountOptions={accountOptions}
        activeDate={activeDate}
        onSave={handleAdd}
        onCancel={() => setOpen(false)}
      />
    </Dialog>
  );
}
