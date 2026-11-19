import { Typography } from "@/components/ui/typography";
import { Line } from "@/components/line"
import { PaginationControls } from "@/components/pagination-controls"
import { SpacerY } from "@/components/space"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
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
        <Typography as="h2" variant="heading-sm">List</Typography>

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
          <Typography as="p" variant="label-lg" className="text-center">Empty List</Typography>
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
      <Typography as="p" variant="label-lg">{account.name}</Typography>
      <Typography as="p" variant="label-lg" className="tabular-nums">{account.currency.symbol}{formattedBalance}</Typography>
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




