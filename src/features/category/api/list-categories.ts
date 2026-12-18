import { privateApi } from "@/lib/axios";
import type { CategoryOption, CategoryType } from "@/types/entity";
import { categoryPageSchema, type ListCategoriesResponse } from "@/types/response";

export const categoryQueryKey = (sessionVersion: number) => ["categories", sessionVersion] as const;

type CategoryListParams = {
  page: number;
  limit: number;
  type?: CategoryType;
  search?: string;
  sortBy?: "asc" | "desc";
};

/**
 * Fetches one page of category folders and their child categories.
 *
 * @param signal - Lets TanStack Query cancel the Axios request when it is
 * no longer needed, such as when the picker switches to a new search.
 */
export async function listCategories(params: CategoryListParams, signal: AbortSignal) {
  const { data } = await privateApi.get<ListCategoriesResponse>("/categories", { params, signal });
  const result = categoryPageSchema.parse(data);
  return { folders: result.data, pagination: result.meta.pagination };
}

export async function listCategoryFolders(signal: AbortSignal) {
  const folders = new Map<string, CategoryOption>();
  let page = 1;
  let hasNextPage: boolean;
  do {
    const result = await listCategories({ page, limit: 100 }, signal);
    for (const { id, name } of result.folders) folders.set(id, { value: id, label: name });
    hasNextPage = result.pagination.hasNextPage;
    page++;
  } while (hasNextPage);
  return Array.from(folders.values());
}

export async function listExpenseCategoryOptions(signal: AbortSignal) {
  const categories = new Map<string, CategoryOption>();
  let page = 1;
  let hasNextPage: boolean;
  do {
    const result = await listCategories({ page, limit: 100, type: "expense" }, signal);
    for (const folder of result.folders) {
      for (const child of folder.children) {
        categories.set(child.id, { value: child.id, label: `${folder.name} / ${child.name}` });
      }
    }
    hasNextPage = result.pagination.hasNextPage;
    page++;
  } while (hasNextPage);
  return Array.from(categories.values());
}
