import { privateApi } from "@/lib/axios";
import type { CategoryType } from "@/types/entity";
import type { CreateCategoryResponse } from "@/types/response";

type CreateCategoryInput = { name: string } & (
  { parentId?: never; type?: never } | { parentId: string; type: CategoryType }
);

export async function createCategory(input: CreateCategoryInput) {
  const { data } = await privateApi.post<CreateCategoryResponse>("/categories", input);
  if (!data?.success) throw new Error("Could not create the category");
}
