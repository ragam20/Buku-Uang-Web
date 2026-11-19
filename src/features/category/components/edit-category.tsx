import { Typography } from "@/components/ui/typography";
import { SpacerY } from "@/components/space"
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { Category } from "@/types/entity";

type EditCategoryProps = {
  category: Category;
  onClose: () => void;
};

const types = [
  { label: "Expense", value: "expense" },
  { label: "Income", value: "income" },
];

export const EditCategory = ({ category, onClose }: EditCategoryProps) => {
  const nameInputId = `edit-category-name-${category.id}`;
  const typeInputId = `edit-category-type-${category.id}`;

  return <Dialog open onOpenChange={(open) => !open && onClose()}>
    <DialogContent className="max-w-md rounded-none border-2 border-ink bg-white p-6 text-ink shadow-[6px_6px_0px_var(--ink)] ring-0 sm:max-w-md">
      <div className="pt-2">
        <DialogTitle><Typography as="span" variant="title-md">Edit {category.type ? "category" : "folder"}</Typography></DialogTitle>

        <div className="mt-4 flex flex-col gap-2">
          <Typography as="label" variant="label-md" htmlFor={nameInputId}>Name</Typography>
          <Input id={nameInputId} defaultValue={category.name} className="p-1 w-full border-[1.5px]" />
        </div>

        {category.type && <>
          <SpacerY />
          <div className="flex flex-col gap-2">
            <Typography as="label" variant="label-md" htmlFor={typeInputId}>Type</Typography>
            <Select items={types} defaultValue={category.type}>
              <SelectTrigger id={typeInputId} className="py-4 w-full">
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
        </>}

        <SpacerY />

        <div className="w-full flex items-center justify-end">
          <Button type="button" onClick={onClose}>Save</Button>
        </div>
      </div>
    </DialogContent>
  </Dialog>
}
