import { Line } from "@/components/line"
import { PaginationControls } from "@/components/pagination-controls"
import { SpacerY } from "@/components/space"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Label } from "@/components/ui/label"
import type { Account } from "@/types/entity"
import { EditAccount } from "./edit-account"
import { EllipsisVertical } from "lucide-react"
import { useState } from "react"

const pageSize = 5;

type ListAccountProps = {
  accounts: Account[];
};

export const ListAccount = ({ accounts }: ListAccountProps) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const totalPages = Math.ceil(accounts.length / pageSize);
  const paginatedAccounts = accounts.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );
  return <div>
    <div className="py-2 px-4 border-2 bg-white">
      <div>
        <h1 className="font-bold text-2xl">List</h1>

        <SpacerY />

        {accounts.length > 0 ?
          <>
            {paginatedAccounts.map((account) => (
              <div key={account.id}>
                <Line />
                <Item account={account} onEdit={setEditingAccount} />
              </div>
            ))
            }
          </> :
          <h1 className="text-center text-xl">Empty List</h1>
        }
      </div>
    </div>

    <SpacerY />

    <PaginationControls
      currentPage={currentPage}
      totalPages={totalPages}
      onPageChange={setCurrentPage}
    />

    {editingAccount && (
      <EditAccount
        key={editingAccount.id}
        account={editingAccount}
        onClose={() => setEditingAccount(null)}
      />
    )}
  </div>
}

interface ItemProps {
  account: Account;
  onDelete?: (account: Account) => void;
  onEdit?: (account: Account) => void;
}
const Item = ({ account, onDelete, onEdit }: ItemProps) => {
  const formattedBalance = new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: account.currency.decimalPlaces,
    maximumFractionDigits: account.currency.decimalPlaces,
  }).format(account.balance);

  return <div className="my-2 flex items-center justify-between">
    <div>
      <Label className="text-md font-bold">{account.name}</Label>
      <p>{account.currency.symbol}{formattedBalance}</p>
    </div>

    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Actions for ${account.name}`}
        render={<Button variant="ghost" className="px-1 py-1" />}
      >
        <EllipsisVertical className="size-4" />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" side="bottom" sideOffset={4}>
        <DropdownMenuItem onClick={() => onEdit?.(account)}>
          Edit
        </DropdownMenuItem>
        <DropdownMenuItem variant="destructive" onClick={() => onDelete?.(account)}>
          Remove
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  </div>
}




