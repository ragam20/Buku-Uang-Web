import { Typography } from "@/components/ui/typography";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { EllipsisVertical, FolderPlus } from "lucide-react"
import { IoIosArrowDown, IoIosArrowUp } from "react-icons/io";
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
import { useAuthStore } from "@/lib/stores/auth.store";
import { categoryErrorMessage } from "../api/category-error";
import type { CategoryRecord } from "../api/category-schemas";
import { categoryQueryKey, listCategories } from "../api/list-categories";
import { AddCategory } from "./add-category";
import { CreateFolder } from "./create-folder";
import { EditCategory } from "./edit-category";
import { DeleteCategory } from "./delete-category";

const pageSize = 3;

export const ListCategory = ({ sessionVersion }: { sessionVersion: number }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [collapsedParents, setCollapsedParents] = useState<Set<string>>(() => new Set());
  const [addCategory, setAddCategory] = useState<{ parentId: string | null } | null>(null);
  const [isCreateFolderOpen, setIsCreateFolderOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryRecord | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<CategoryRecord | null>(null);
  const queryClient = useQueryClient();
  const queryKey = categoryQueryKey(sessionVersion);
  const query = useQuery({
    queryKey: [...queryKey, "management", currentPage],
    queryFn: ({ signal }) => listCategories({ page: currentPage, limit: pageSize }, signal),
    networkMode: "always",
  });

  const folders = query.data?.folders ?? [];
  const totalPages = query.data?.pagination.totalPages ?? 0;
  const lastPage = Math.max(1, totalPages);
  const isPageOutOfRange = !!query.data && currentPage > lastPage;
  if (isPageOutOfRange && !query.isFetching) setCurrentPage(lastPage);

  const refreshCategories = () => {
    if (useAuthStore.getState().sessionVersion !== sessionVersion) return;
    void queryClient.cancelQueries({ queryKey }).then(() => queryClient.invalidateQueries({ queryKey }));
  };

  const toggleParent = (parentId: string) => {
    setCollapsedParents((current) => {
      const next = new Set(current);
      if (next.has(parentId)) next.delete(parentId);
      else next.add(parentId);
      return next;
    });
  };

  return <div>
    <SpacerY />
    <div className="py-2 px-4 border-2 bg-white">
      <div>
        <div className="flex items-center justify-between gap-3">
          <Typography as="h2" variant="heading-sm">List</Typography>
          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" onClick={() => setAddCategory({ parentId: null })}>
              Add category
            </Button>
            <Button type="button" onClick={() => setIsCreateFolderOpen(true)}>
              <FolderPlus className="size-4" />
              Create folder
            </Button>
          </div>
        </div>

        <SpacerY />

        {(query.isPending || isPageOutOfRange) && (
          <Typography as="p" variant="body-md" role="status">Loading categories…</Typography>
        )}
        {query.isError && (
          <div className="flex flex-wrap items-center gap-3">
            <Typography as="p" variant="body-sm" role="alert" className="text-destructive">
              {categoryErrorMessage(query.error, "Could not load categories.")}
            </Typography>
            <Button type="button" variant="outline" disabled={query.isFetching} onClick={() => void query.refetch()}>Retry</Button>
          </div>
        )}
        {folders.map((category) => {
          const parentId = category.id;
          const isExpanded = !collapsedParents.has(parentId);
          const children = category.children;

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
                onAdd={() => setAddCategory({ parentId })}
                onEdit={() => setEditingCategory(category)}
                onDelete={() => setDeletingCategory(category)}
              />
            </div>

            {isExpanded && children.length > 0 && <div className="ml-4">
              {children.map((child, index) => <div key={child.id}>
                {index > 0 && <Line />}
                <div className="flex items-center justify-between gap-2 py-2">
                  <div className="min-w-0 pl-2">
                    <Typography as="p" variant="label-lg" className="block truncate">{child.name}</Typography>
                    <Typography as="p" variant="body-sm" className="capitalize text-ink/70">{child.type}</Typography>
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
        {query.isSuccess && !isPageOutOfRange && folders.length === 0 && (
          <Typography as="p" variant="label-lg" className="text-center">Empty List</Typography>
        )}
      </div>
    </div>

    <SpacerY />

    <PaginationControls
      currentPage={currentPage}
      totalPages={totalPages}
      onPageChange={setCurrentPage}
    />

    {addCategory && <AddCategory
      initialParentId={addCategory.parentId}
      sessionVersion={sessionVersion}
      onClose={() => setAddCategory(null)}
      onCreated={refreshCategories}
    />}
    {isCreateFolderOpen && <CreateFolder
      onClose={() => setIsCreateFolderOpen(false)}
      onCreated={refreshCategories}
    />}
    {editingCategory && <EditCategory
      category={editingCategory}
      sessionVersion={sessionVersion}
      onClose={() => setEditingCategory(null)}
      onSaved={refreshCategories}
    />}
    {deletingCategory && <DeleteCategory
      category={deletingCategory}
      onClose={() => setDeletingCategory(null)}
      onDeleted={refreshCategories}
    />}
  </div>;
};

type CategoryActionsProps = {
  category: CategoryRecord;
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
