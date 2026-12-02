import { privateApi } from "@/lib/axios";
import type { CategoryType } from "@/types/entity";
import type { UpdateCategoryResponse } from "@/types/response";

export async function updateCategory(id: string, changes: { name?: string; type?: CategoryType }) {
  const { data } = await privateApi.patch<UpdateCategoryResponse>(`/categories/${id}`, changes);
  if (!data?.success) throw new Error("Could not update the category");
}
