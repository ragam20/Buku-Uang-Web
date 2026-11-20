import { Typography } from "@/components/ui/typography";
import { SpacerY } from "@/components/space"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import type { Account } from "@/types/entity"

interface EditAccountProps {
  account: Account;
  onClose: () => void;
}

export const EditAccount = ({ account, onClose }: EditAccountProps) => {
  const nameInputId = `edit-account-name-${account.id}`
  const balanceInputId = `edit-account-balance-${account.id}`

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <div className="pt-2">
          <DialogTitle><Typography as="span" variant="title-md">Edit account</Typography></DialogTitle>

          <div className="mt-4">
            <div className="flex flex-col gap-2">
              <Typography as="label" variant="label-md" htmlFor={nameInputId}>Name</Typography>
              <Input id={nameInputId} defaultValue={account.name} />
            </div>

            <SpacerY />

            <div className="flex flex-col gap-2">
              <Typography as="label" variant="label-md" htmlFor={balanceInputId}>Balance</Typography>
              <Input id={balanceInputId} type="number" defaultValue={account.balance} />
            </div>
          </div>

          <SpacerY />

          <div className="w-full flex items-center justify-end">
            <Button type="button">Save</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
