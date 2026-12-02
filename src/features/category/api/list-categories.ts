import * as z from "zod";
import { privateApi } from "@/lib/axios";
import { categoryFolderSchema, type CategoryType } from "./category-schemas";

export const categoryQueryKey = (sessionVersion: number) => ["categories", sessionVersion] as const;

const categoryPageSchema = z.object({
  success: z.literal(true),
  data: z.array(categoryFolderSchema),
  meta: z.object({
    pagination: z.object({
      page: z.int().positive(),
      limit: z.int().positive(),
      total: z.int().nonnegative(),
      totalPages: z.int().nonnegative(),
      hasNextPage: z.boolean(),
    }),
  }),
});

type CategoryListParams = {
  page: number;
  limit: number;
  type?: CategoryType;
  search?: string;
};

/**
 * Fetches one page of category folders and their child categories.
 *
 * @param signal - Lets TanStack Query cancel the Axios request when it is
 * no longer needed, such as when the picker switches to a new search.
 */
export async function listCategories(params: CategoryListParams, signal: AbortSignal) {
  const { data } = await privateApi.get<unknown>("/categories", { params, signal });
  const result = categoryPageSchema.parse(data);
  return { folders: result.data, pagination: result.meta.pagination };
}

export async function listCategoryFolders(signal: AbortSignal) {
  const folders = new Map<string, { value: string; label: string }>();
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
