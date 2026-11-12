import { useState } from "react";
import { EllipsisVertical } from "lucide-react"
import { Line } from "@/components/line";
import { PaginationControls } from "@/components/pagination-controls";
import { SpacerY } from "@/components/space";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import type { Category } from "@/types/entity";
import { SearchField } from "@/components/search-field";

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
    <SpacerY />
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
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Actions for ${category.name}`}
        render={<Button variant="ghost" className="px-1 py-1" />}
      >
        <EllipsisVertical className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" side="bottom" sideOffset={4}>
        <DropdownMenuItem onClick={() => onEdit?.(category)}>
          Edit
        </DropdownMenuItem>
        <DropdownMenuItem variant="destructive" onClick={() => onDelete?.(category)}>
          Remove
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  </div>
};
