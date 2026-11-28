import { Typography } from "@/components/ui/typography";
import { Line } from "@/components/line"
import { PaginationControls } from "@/components/pagination-controls"
import { SpacerY } from "@/components/space"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import type { AccountRecord } from "../api/account-schemas"
import { EditAccount } from "./edit-account"
import { RemoveAccount } from "./remove-account"
import { EllipsisVertical } from "lucide-react"
import { useState } from "react"

type ListAccountProps = {
  accounts: AccountRecord[];
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onChanged: () => void;
};

export const ListAccount = ({ accounts, currentPage, totalPages, onPageChange, onChanged }: ListAccountProps) => {
  const [editingAccount, setEditingAccount] = useState<AccountRecord | null>(null);
  const [removingAccount, setRemovingAccount] = useState<AccountRecord | null>(null);
  return <div>
    <div className="py-2 px-4 border-2 bg-white">
      <div>
        <Typography as="h2" variant="heading-sm">List</Typography>

        <SpacerY />

        {accounts.length > 0 ?
          <>
            {accounts.map((account) => (
              <div key={account.id}>
                <Line />
                <Item account={account} onEdit={setEditingAccount} onRemove={setRemovingAccount} />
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
      onPageChange={onPageChange}
    />

    {editingAccount && (
      <EditAccount
        key={editingAccount.id}
        account={editingAccount}
        onClose={() => setEditingAccount(null)}
        onSaved={onChanged}
      />
    )}
    {removingAccount && (
      <RemoveAccount
        account={removingAccount}
        onClose={() => setRemovingAccount(null)}
        onRemoved={onChanged}
      />
    )}
  </div>
}

interface ItemProps {
  account: AccountRecord;
  onRemove: (account: AccountRecord) => void;
  onEdit: (account: AccountRecord) => void;
}
const Item = ({ account, onRemove, onEdit }: ItemProps) => {
  const formattedBalance = new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: account.currency.decimalPlaces,
    maximumFractionDigits: Math.max(account.currency.decimalPlaces, 4),
  }).format(account.balance as Intl.StringNumericLiteral);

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
        <DropdownMenuItem onClick={() => onEdit(account)}>
          Edit
        </DropdownMenuItem>
        <DropdownMenuItem variant="destructive" onClick={() => onRemove(account)}>
          Remove
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  </div>
}




