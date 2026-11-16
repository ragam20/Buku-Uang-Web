import { SpacerY } from "@/components/space"
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { Category } from "@/types/entity";

type AddCategoryProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  parents: Category[];
  initialParentId: string | null;
};

const types = [
  { label: "Expense", value: "expense" },
  { label: "Income", value: "income" },
];

export const AddCategory = ({ open, onOpenChange, parents, initialParentId }: AddCategoryProps) => {
  return <Dialog open={open} onOpenChange={onOpenChange}>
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
            <label htmlFor="category-parent" className="font-bold">Parent folder</label>
            <Select items={parents.map((parent) => ({ label: parent.name, value: String(parent.id) }))} defaultValue={initialParentId ?? undefined}>
              <SelectTrigger id="category-parent" className="py-4 w-full">
                <SelectValue className="font-medium" placeholder="Choose a parent folder" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {parents.map((parent) => (
                    <SelectItem className="font-medium" key={parent.id} value={String(parent.id)}>{parent.name}</SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <SpacerY />

          <div className="flex flex-col gap-2">
            <label htmlFor="category-type" className="font-bold">Type</label>
            <Select items={types} defaultValue="expense">
              <SelectTrigger id="category-type" className="py-4 w-full">
                <SelectValue className="font-medium" placeholder="Choose a type" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {types.map((type) => (
                    <SelectItem className="font-medium" key={type.value} value={type.value}>{type.label}</SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </div>

        <SpacerY />

        <div className="w-full flex items-center justify-end">
          <Button type="button" onClick={() => onOpenChange(false)}>Add</Button>
        </div>
      </div>
    </DialogContent>
  </Dialog>
}
