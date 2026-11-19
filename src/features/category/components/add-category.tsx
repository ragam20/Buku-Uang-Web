import { Typography } from "@/components/ui/typography";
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
        <DialogTitle><Typography as="span" variant="title-md">Add new category</Typography></DialogTitle>

        <div className="mt-4">
          <div className="flex flex-col gap-2">
            <Typography as="label" variant="label-md" htmlFor="category-name">Name</Typography>
            <Input id="category-name" placeholder="example: education" className="p-1 w-full border-[1.5px]" />
          </div>

          <SpacerY />

          <div className="flex flex-col gap-2">
            <Typography as="label" variant="label-md" htmlFor="category-parent">Parent folder</Typography>
            <Select items={parents.map((parent) => ({ label: parent.name, value: String(parent.id) }))} defaultValue={initialParentId ?? undefined}>
              <SelectTrigger id="category-parent" className="py-4 w-full">
                <SelectValue placeholder="Choose a parent folder" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {parents.map((parent) => (
                    <SelectItem key={parent.id} value={String(parent.id)}>{parent.name}</SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <SpacerY />

          <div className="flex flex-col gap-2">
            <Typography as="label" variant="label-md" htmlFor="category-type">Type</Typography>
            <Select items={types} defaultValue="expense">
              <SelectTrigger id="category-type" className="py-4 w-full">
                <SelectValue placeholder="Choose a type" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {types.map((type) => (
                    <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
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
