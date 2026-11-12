import { SpacerY } from "@/components/space"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"

export const AddAccount = () => {
  return <Dialog>
    <DialogTrigger render={<Button className="w-full sm:w-fit" />}>Create Account</DialogTrigger>

    <DialogContent className="max-w-md rounded-none border-2 border-ink bg-white p-6 text-ink shadow-[6px_6px_0px_var(--ink)] ring-0 sm:max-w-md">
      <div className="pt-2">
        <DialogTitle className="font-bold text-xl">Add new category</DialogTitle>

        <div className="mt-4">
          <div className="flex flex-col gap-2">
            <label htmlFor="category-name" className="font-bold">Name</label>
            <Input id="category-name" placeholder="example: Credit Card" className="p-1 w-full border-[1.5px] font-medium" />
          </div>

          <SpacerY />

          <div className="flex flex-col gap-2">
            <label htmlFor="category-name" className="font-bold">Balance</label>
            <Input id="category-name" type="number" className="p-1 w-full border-[1.5px] font-medium" />
          </div>

          <SpacerY />

        </div>

        <SpacerY />

        <div className="w-full flex items-center justify-end">
          <Button>Add</Button>
        </div>
      </div>
    </DialogContent>
  </Dialog>
}
