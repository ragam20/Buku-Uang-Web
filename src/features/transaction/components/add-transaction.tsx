import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { createDummyTransaction } from "@/types/dummy";
import type { Account, Transaction } from "@/types/entity";
import { TransactionDialogContent } from "./transaction-form";

type AddTransactionProps = {
  accounts: Account[];
  activeDate: string;
  onAdd: (transaction: Transaction) => void;
};

export function AddTransaction({ accounts, activeDate, onAdd }: AddTransactionProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button className="w-full sm:w-fit" />}><Plus size={18} /> Add Transaction</DialogTrigger>
      <TransactionDialogContent
        accounts={accounts}
        activeDate={activeDate}
        onSave={(values) => {
          onAdd(createDummyTransaction(values));
          setOpen(false);
        }}
        onCancel={() => setOpen(false)}
      />
    </Dialog>
  );
}
