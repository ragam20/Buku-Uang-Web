import { Typography } from "@/components/ui/typography";
import { useId, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronDown, ChevronUp, EllipsisVertical, Folder, FolderPlus, Plus } from "lucide-react";
import { FilterBox } from "@/components/filter-box";
import { Line } from "@/components/line";
import { PaginationControls } from "@/components/pagination-controls";
import { SortBy } from "@/components/sort-by";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuthStore } from "@/lib/stores/auth.store";
import { budgetQueryKey } from "@/features/budget/api/list-budgets";
import { categoryErrorMessage } from "../api/category-error";
import type { CategoryRecord, CategoryType } from "@/types/entity";
import { categoryQueryKey, listCategories } from "../api/list-categories";
import { categoryTypesQueryKey, listCategoryTypes } from "../api/list-category-types";
import { AddCategory } from "./add-category";
import { CreateFolder } from "./create-folder";
import { EditCategory } from "./edit-category";
import { DeleteCategory } from "./delete-category";

const pageSize = 3;
const sortOptions = [
  { label: "Name A–Z", value: "asc" },
  { label: "Name Z–A", value: "desc" },
] as const;

type SortOption = (typeof sortOptions)[number]["value"];

export const ListCategory = ({ sessionVersion }: { sessionVersion: number }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState<SortOption>("asc");
  const [filters, setFilters] = useState<{ search?: string; type?: CategoryType }>({});
  const [draftType, setDraftType] = useState<CategoryType | "all">("all");
  const typeId = useId();
  const [collapsedParents, setCollapsedParents] = useState<Set<string>>(() => new Set());
  const [addCategory, setAddCategory] = useState<{ parentId: string | null } | null>(null);
  const [isCreateFolderOpen, setIsCreateFolderOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryRecord | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<CategoryRecord | null>(null);
  const queryClient = useQueryClient();
  const queryKey = categoryQueryKey(sessionVersion);
  const listParams = { page: currentPage, limit: pageSize, sortBy, ...filters };
  const query = useQuery({
    queryKey: [...queryKey, "management", listParams],
    queryFn: ({ signal }) => listCategories(listParams, signal),
    networkMode: "always",
  });
  const types = useQuery({
    queryKey: categoryTypesQueryKey(sessionVersion),
    queryFn: ({ signal }) => listCategoryTypes(signal),
    networkMode: "always",
  });
  const typeOptions = [{ label: "All types", value: "all" } as const, ...(types.data ?? [])];
  const isFiltered = !!(filters.search || filters.type);

  const folders = query.data?.folders ?? [];
  const totalPages = query.data?.pagination.totalPages ?? 0;
  const lastPage = Math.max(1, totalPages);
  const isPageOutOfRange = !!query.data && currentPage > lastPage;
  if (isPageOutOfRange && !query.isFetching) setCurrentPage(lastPage);

  const refreshCategories = () => {
    if (useAuthStore.getState().sessionVersion !== sessionVersion) return;
    void queryClient.cancelQueries({ queryKey }).then(() => queryClient.invalidateQueries({ queryKey }));
  };

  const applyFilters = (query: string) => {
    const search = query.trim() || undefined;
    const type = draftType === "all" ? undefined : draftType;
    setFilters({ search, type });
    setCurrentPage(1);
    if (search || type) setCollapsedParents(new Set());
  };

  const resetFilters = () => {
    setDraftType("all");
    setFilters({});
    setCurrentPage(1);
  };

  const changeSort = (value: SortOption) => {
    setSortBy(value);
    setCurrentPage(1);
  };

  const toggleParent = (parentId: string) => {
    setCollapsedParents((current) => {
      const next = new Set(current);
      if (next.has(parentId)) next.delete(parentId);
      else next.add(parentId);
      return next;
    });
  };

  return <>
    <PageHeader title="Category" description="Organize income and expenses into folders." actions={
      <>
        <Button type="button" className="w-full @sm:w-auto" onClick={() => setAddCategory({ parentId: null })}>
          <Plus aria-hidden="true" /> Add category
        </Button>
        <Button type="button" variant="outline" className="w-full @sm:w-auto" onClick={() => setIsCreateFolderOpen(true)}>
          <FolderPlus aria-hidden="true" className="size-5" />
          Create folder
        </Button>
      </>
    } />
    <div className="data-panel px-4">
      <div>
        <div className="flex flex-col gap-3 py-4 @xl:flex-row @xl:items-center @xl:justify-between">
          <Typography as="h2" variant="heading-sm">Category list</Typography>
          <div className="flex min-w-0 items-center gap-3 @xl:justify-end">
            <div className="min-w-0 flex-1 @xl:flex-initial">
              <SortBy options={sortOptions} value={sortBy} onChange={changeSort} className="w-full @xl:w-52" />
            </div>
            <FilterBox active={isFiltered} onApply={applyFilters} onReset={resetFilters} triggerClassName="w-12 shrink-0 px-0 @xl:w-28">
              <div className="flex flex-col gap-2">
                <Typography as="label" variant="label-md" htmlFor={typeId}>Category type</Typography>
                <Select items={typeOptions} value={draftType} onValueChange={(value) => {
                  if (value !== null) setDraftType(value);
                }}>
                  <SelectTrigger id={typeId} className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {typeOptions.map(({ label, value }) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
                  </SelectContent>
                </Select>
                {types.isPending && (
                  <Typography as="p" variant="body-sm" role="status">Loading category types…</Typography>
                )}
                {types.isError && (
                  <div className="flex flex-wrap items-center gap-2">
                    <Typography as="p" variant="body-sm" role="alert" className="text-destructive">
                      Could not load category types.
                    </Typography>
                    <Button type="button" variant="outline" size="sm" disabled={types.isFetching} onClick={() => void types.refetch()}>
                      Retry
                    </Button>
                  </div>
                )}
              </div>
            </FilterBox>
          </div>
        </div>

        {(query.isPending || isPageOutOfRange) && (
          <Typography as="p" variant="body-md" role="status">Loading categories…</Typography>
        )}
        {query.isError && (
          <div className="flex flex-wrap items-center gap-3 pb-4">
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
            <div className="flex py-3 items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                {children.length === 0 && <span className="grid size-10 shrink-0 place-items-center">
                  <Folder aria-hidden="true" className="size-5" />
                </span>}
                {children.length > 0 && <button
                  type="button"
                  aria-label={`${isExpanded ? "Collapse" : "Expand"} ${category.name}`}
                  aria-expanded={isExpanded}
                  onClick={() => toggleParent(parentId)}
                  className="flex size-10 shrink-0 cursor-pointer items-center justify-center border border-ink text-ink hover:bg-background aria-expanded:bg-secondary/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink"
                >
                  {isExpanded
                    ? <ChevronUp aria-hidden="true" className="size-5" />
                    : <ChevronDown aria-hidden="true" className="size-5" />}
                </button>}
                <Typography as="p" variant="title-md" className="wrap-anywhere">{category.name}</Typography>
              </div>
              <CategoryActions
                category={category}
                isFolder
                onAdd={() => setAddCategory({ parentId })}
                onEdit={() => setEditingCategory(category)}
                onDelete={() => setDeletingCategory(category)}
              />
            </div>

            {isExpanded && children.length > 0 && <div className="ml-5 border-l-2 border-ink/20 pl-6">
              {children.map((child, index) => <div key={child.id}>
                {index > 0 && <Line />}
                <div className="flex items-center justify-between gap-2 py-3">
                  <div className="min-w-0">
                    <Typography as="p" variant="label-lg" className="block wrap-anywhere">{child.name}</Typography>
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
          <Typography as="p" variant="label-lg" className="border-t border-ink/20 py-8 text-center">
            {isFiltered ? "No categories match your filters." : "No categories yet."}
          </Typography>
        )}
      </div>
    </div>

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
      onDeleted={() => {
        refreshCategories();
        if (useAuthStore.getState().sessionVersion !== sessionVersion) return;
        const budgetKey = budgetQueryKey(sessionVersion);
        void queryClient.cancelQueries({ queryKey: budgetKey }).then(() => queryClient.invalidateQueries({ queryKey: budgetKey }));
      }}
    />}
  </>;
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
      <EllipsisVertical className="size-5" />
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" side="bottom" sideOffset={4}>
      {isFolder && <DropdownMenuItem onClick={onAdd}>Add category</DropdownMenuItem>}
      <DropdownMenuItem onClick={onEdit}>Edit</DropdownMenuItem>
      <DropdownMenuItem variant="destructive" onClick={onDelete}>Delete</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
};
