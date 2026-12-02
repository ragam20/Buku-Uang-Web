import { privateApi } from "@/lib/axios";
import { categoryTypesSchema, type ListCategoryTypesResponse } from "@/types/response";

export async function listCategoryTypes(signal: AbortSignal) {
  const { data } = await privateApi.get<ListCategoryTypesResponse>("/categories/types", { signal });
  return categoryTypesSchema.parse(data).data;
}

export const categoryTypesQueryKey = (sessionVersion: number) => ["category-types", sessionVersion] as const;
