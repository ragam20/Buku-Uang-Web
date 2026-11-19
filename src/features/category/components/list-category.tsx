import { Typography } from "@/components/ui/typography";
import { useState } from "react";
import { EllipsisVertical, FolderPlus } from "lucide-react"
import { IoIosArrowDown, IoIosArrowUp } from "react-icons/io";
import { Line } from "@/components/line";
import { PaginationControls } from "@/components/pagination-controls";
import { SpacerY } from "@/components/space";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { categories } from "@/types/dummy";
import { AddCategory } from "./add-category";
import { CreateFolder } from "./create-folder";
import { EditCategory } from "./edit-category";
import type { Category } from "@/types/entity";

const pageSize = 3;

export const ListCategory = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [expandedParents, setExpandedParents] = useState<Set<string>>(
    () => new Set(categories.map((category) => String(category.id))),
  );
  const [isAddCategoryOpen, setIsAddCategoryOpen] = useState(false);
  const [initialParentId, setInitialParentId] = useState<string | null>(null);
  const [isCreateFolderOpen, setIsCreateFolderOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);

  const totalPages = Math.ceil(categories.length / pageSize);
  const paginatedCategories = categories.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  const toggleParent = (parentId: string) => {
    setExpandedParents((current) => {
      const next = new Set(current);
      if (next.has(parentId)) next.delete(parentId);
      else next.add(parentId);
      return next;
    });
  };

  const openAddCategory = (parentId: string | null = null) => {
    setInitialParentId(parentId);
    setIsAddCategoryOpen(true);
  };

  return <div>
    <SpacerY />
    <div className="py-2 px-4 border-2 bg-white">
      <div>
        <div className="flex items-center justify-between gap-3">
          <Typography as="h2" variant="heading-sm">List</Typography>
          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" onClick={() => openAddCategory()}>
              Add category
            </Button>
            <Button type="button" onClick={() => setIsCreateFolderOpen(true)}>
              <FolderPlus className="size-4" />
              Create folder
            </Button>
          </div>
        </div>

        <SpacerY />

        {categories.length > 0 ?
          <>
            {paginatedCategories.map((category) => {
              const parentId = String(category.id);
              const isExpanded = expandedParents.has(parentId);
              const children = category.children ?? [];

              return <div key={parentId}>
                <Line />
                <div className="my-2 flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    {children.length > 0 && <button
                      type="button"
                      aria-label={`${isExpanded ? "Collapse" : "Expand"} ${category.name}`}
                      aria-expanded={isExpanded}
                      onClick={() => toggleParent(parentId)}
                      className="flex size-8 shrink-0 items-center justify-center rounded-none text-ink hover:bg-[#efe9de] focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink"
                    >
                      {isExpanded
                        ? <IoIosArrowUp aria-hidden="true" className="size-5" />
                        : <IoIosArrowDown aria-hidden="true" className="size-5" />}
                    </button>}
                    <Typography as="p" variant="label-lg" className="truncate">{category.name}</Typography>
                  </div>
                  <CategoryActions
                    category={category}
                    isFolder
                    onAdd={() => openAddCategory(parentId)}
                    onEdit={() => setEditingCategory(category)}
                    onDelete={() => setDeletingCategory(category)}
                  />
                </div>

                {isExpanded && children.length > 0 && <div className="ml-4">
                  {children.map((child, index) => <div key={String(child.id)}>
                    {index > 0 && <Line />}
                    <div className="flex items-center justify-between gap-2 py-2">
                      <div className="min-w-0 pl-2">
                        <Typography as="p" variant="label-lg" className="block truncate">{child.name}</Typography>
                        {child.type && <Typography as="p" variant="body-sm" className="capitalize text-ink/70">{child.type}</Typography>}
                      </div>
                      <CategoryActions
                        category={child}
                        onEdit={() => setEditingCategory(child)}
                        onDelete={() => setDeletingCategory(child)}
                      />
                    </div>
                  </div>)}
                </div>}
              </div>;
            })}
          </>
          : <Typography as="p" variant="label-lg" className="text-center">Empty List</Typography>
        }
      </div>
    </div>

    <SpacerY />

    <PaginationControls
      currentPage={currentPage}
      totalPages={totalPages}
      onPageChange={setCurrentPage}
    />

    <AddCategory
      key={`${isAddCategoryOpen}-${initialParentId ?? "none"}`}
      open={isAddCategoryOpen}
      onOpenChange={setIsAddCategoryOpen}
      parents={categories}
      initialParentId={initialParentId}
    />
    <CreateFolder open={isCreateFolderOpen} onOpenChange={setIsCreateFolderOpen} />

    {editingCategory && <EditCategory
      key={String(editingCategory.id)}
      category={editingCategory}
      onClose={() => setEditingCategory(null)}
    />}

    <Dialog open={Boolean(deletingCategory)} onOpenChange={(open) => !open && setDeletingCategory(null)}>
      <DialogContent className="max-w-md rounded-none border-2 border-ink bg-white p-6 text-ink shadow-[6px_6px_0px_var(--ink)] ring-0 sm:max-w-md">
        <div className="pt-2">
          <DialogTitle><Typography as="span" variant="title-md">Delete {deletingCategory?.type ? "category" : "folder"}?</Typography></DialogTitle>
          <Typography as="p" variant="body-md" className="mt-4">
            Delete <Typography as="strong" variant="label-lg">{deletingCategory?.name}</Typography>
            {!deletingCategory?.type && " and its child categories"}?
          </Typography>
          <SpacerY />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setDeletingCategory(null)}>Cancel</Button>
            <Button type="button" variant="destructive" onClick={() => setDeletingCategory(null)}>Delete</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  </div>;
};

type CategoryActionsProps = {
  category: Category;
  isFolder?: boolean;
  onAdd?: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

const CategoryActions = ({ category, isFolder = false, onAdd, onEdit, onDelete }: CategoryActionsProps) => {
  return <DropdownMenu>
    <DropdownMenuTrigger
      aria-label={`Actions for ${category.name}`}
      render={<Button variant="ghost" size="icon-sm" />}
    >
      <EllipsisVertical className="size-4" />
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" side="bottom" sideOffset={4}>
      {isFolder && <DropdownMenuItem onClick={onAdd}>Add category</DropdownMenuItem>}
      <DropdownMenuItem onClick={onEdit}>Edit</DropdownMenuItem>
      <DropdownMenuItem variant="destructive" onClick={onDelete}>Delete</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
};
