import { privateApi } from "@/lib/axios";
import type { ApiResponse } from "@/types/response";
import type { CategoryType } from "./category-schemas";

export async function updateCategory(id: string, changes: { name?: string; type?: CategoryType }) {
  const { data } = await privateApi.patch<ApiResponse<unknown>>(`/categories/${id}`, changes);
  if (!data?.success) throw new Error("Could not update the category");
}
