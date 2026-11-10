import { SpacerY } from "@/components/space"
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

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
  return <Dialog>
    <DialogTrigger render={<Button className="w-full sm:w-fit" />}>Add category</DialogTrigger>

    <DialogContent className="max-w-md rounded-none border-2 border-ink bg-white p-6 text-ink shadow-[6px_6px_0px_var(--ink)] ring-0 sm:max-w-md">
      <div className="pt-2">
        <DialogTitle className="font-bold text-xl">Add new category</DialogTitle>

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
    </DialogContent>
  </Dialog>
}
