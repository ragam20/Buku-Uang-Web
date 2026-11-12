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

const accounts: Account[] = [
  { id: 1, name: "BCA", balance: 4000000 },
  { id: 2, name: "BRI", balance: 4200000 },
  { id: 3, name: "Dana", balance: 3040000 },
  { id: 4, name: "Gopay", balance: 1200000 },
]

const pageSize = 1;

export const ListAccount = () => {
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
              <div>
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
  return <div className="my-2 flex items-center justify-between">
    <div>
      <Label className="text-md font-bold">{account.name}</Label>
      <p>Rp{account.balance}</p>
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




