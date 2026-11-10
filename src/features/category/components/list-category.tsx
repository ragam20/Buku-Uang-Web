import { useState } from "react";
import { EllipsisVertical } from "lucide-react"
import { Menu } from "@base-ui/react/menu";
import { Line } from "@/components/line";
import { PaginationControls } from "@/components/pagination-controls";
import { SpacerY } from "@/components/space";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import type { Category } from "@/types/entity";

const categories: Category[] = [
  { id: 1, name: "Salary", type: "income" },
  { id: 2, name: "Freelance", type: "income" },
  { id: 3, name: "Food & Drinks", type: "expense" },
  { id: 4, name: "Transportation", type: "expense" },
  { id: 5, name: "Entertainment", type: "expense" },
  { id: 6, name: "Salary", type: "income" },
  { id: 7, name: "Freelance", type: "income" },
  { id: 8, name: "Food & Drinks", type: "expense" },
  { id: 9, name: "Transportation", type: "expense" },
  { id: 10, name: "Entertainment", type: "expense" },
  { id: 1, name: "Salary", type: "income" },
  { id: 2, name: "Freelance", type: "income" },
  { id: 3, name: "Food & Drinks", type: "expense" },
  { id: 4, name: "Transportation", type: "expense" },
  { id: 5, name: "Entertainment", type: "expense" },
  { id: 6, name: "Salary", type: "income" },
  { id: 7, name: "Freelance", type: "income" },
  { id: 8, name: "Food & Drinks", type: "expense" },
  { id: 9, name: "Transportation", type: "expense" },
  { id: 10, name: "Entertainment", type: "expense" },
];
const pageSize = 10;

export const ListCategory = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = Math.ceil(categories.length / pageSize);
  const paginatedCategories = categories.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  return <div>
    <div className="py-2 px-4 border-2 bg-white">
      <div className="">
        <h1 className="font-bold text-2xl">List</h1>

        <SpacerY />

        {categories.length > 0 ?
          <>
            {paginatedCategories.map((category, index) => (
              <div key={`${category.id}-${index}`}>
                <Line />
                <Item category={category} />
              </div>
            ))}
          </>
          :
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

  </div>
};

type CategoryItemProps = {
  category: Category;
  onDelete?: (category: Category) => void;
  onEdit?: (category: Category) => void;
};
export const Item = ({ category, onDelete, onEdit }: CategoryItemProps) => {
  return <div className="my-2 flex items-center justify-between">
    <div>
      <Label className="text-md font-bold">{category.name}</Label>
      <p>{category.type}</p>
    </div>
    <Menu.Root>
      <Menu.Trigger
        aria-label={`Actions for ${category.name}`}
        render={<Button variant="ghost" className="px-1 py-1" />}
      >
        <EllipsisVertical className="size-4" />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner className="z-50 outline-none" sideOffset={4} align="end">
          <Menu.Popup className="min-w-32 border-2 border-[var(--ink)] bg-white py-1 text-ink shadow-[3px_3px_0px_var(--ink)] outline-none">
            <Menu.Item
              className="cursor-pointer px-3 py-2 font-medium outline-none data-highlighted:bg-primary"
              onClick={() => onEdit?.(category)}
            >
              Edit
            </Menu.Item>
            <Menu.Item
              className="cursor-pointer px-3 py-2 font-medium text-red-600 outline-none data-highlighted:bg-red-50"
              onClick={() => onDelete?.(category)}
            >
              Remove
            </Menu.Item>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  </div>
};
