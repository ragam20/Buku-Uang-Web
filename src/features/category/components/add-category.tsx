import { SpacerY } from "@/components/space"
import { Button } from "@/components/ui/button";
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
  return <div className="w-full border-2 px-4 bg-white">
    <div className="pt-4 pb-6">
      <h1 className="font-bold text-xl">Add new category</h1>

      <div className="mt-4">
        <div className="flex flex-col gap-2">
          <label className="font-bold">Name</label>
          <Input placeholder="example: education" className={"p-1 w-full border-[1.5px] font-medium"} />
        </div>

        <SpacerY />

        <div className="flex flex-col gap-2">
          <label className="font-bold">Type</label>
          <Select items={items}>
            <SelectTrigger className="py-4 w-full">
              <SelectValue className="font-medium" placeholder={items[0].label} />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {items.map((item) => (
                  <SelectItem className={"font-medium"} key={item.label} value={item.value}>{item.label}</SelectItem>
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
  </div>
}
