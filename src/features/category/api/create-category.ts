import { privateApi } from "@/lib/axios";
import type { ApiResponse } from "@/types/response";
import type { CategoryType } from "./category-schemas";

type CreateCategoryInput = { name: string } & (
  { parentId?: never; type?: never } | { parentId: string; type: CategoryType }
);

export async function createCategory(input: CreateCategoryInput) {
  const { data } = await privateApi.post<ApiResponse<unknown>>("/categories", input);
  if (!data?.success) throw new Error("Could not create the category");
}
