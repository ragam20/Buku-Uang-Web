import { SpacerY } from "@/components/space"
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog } from "@base-ui/react/dialog"
import { XIcon } from "lucide-react"

type CategoryType = {
  label: string;
  value: string;
};
const items: CategoryType[] = [
  {
    label: "Expense",
    value: "expense",
  },
  {
    label: "Income",
    value: "income",
  }
]

export const AddCategory = () => {
  return <Dialog.Root>
    <Dialog.Trigger render={<Button className="w-full sm:w-fit" />}>Add category</Dialog.Trigger>

    <Dialog.Portal>
      <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/40" />
      <Dialog.Popup className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 border-2 border-[var(--ink)] bg-white p-6 shadow-[6px_6px_0px_var(--ink)] outline-none">
        <Dialog.Close
          aria-label="Close dialog"
          className="absolute right-3 top-3 inline-flex size-8 cursor-pointer items-center justify-center border-2 border-[var(--ink)] bg-white text-ink hover:bg-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          <XIcon aria-hidden="true" size={18} />
        </Dialog.Close>

        <div className="pt-2">
          <Dialog.Title className="font-bold text-xl">Add new category</Dialog.Title>

          <div className="mt-4">
            <div className="flex flex-col gap-2">
              <label htmlFor="category-name" className="font-bold">Name</label>
              <Input id="category-name" placeholder="example: education" className="p-1 w-full border-[1.5px] font-medium" />
            </div>

            <SpacerY />

            <div className="flex flex-col gap-2">
              <label htmlFor="category-type" className="font-bold">Type</label>
              <Select items={items}>
                <SelectTrigger id="category-type" className="py-4 w-full">
                  <SelectValue className="font-medium" placeholder={items[0].label} />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {items.map((item) => (
                      <SelectItem className="font-medium" key={item.label} value={item.value}>{item.label}</SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div>

          <SpacerY />

          <div className="w-full flex items-center justify-end">
            <Button>Add</Button>
          </div>
        </div>
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>
}
