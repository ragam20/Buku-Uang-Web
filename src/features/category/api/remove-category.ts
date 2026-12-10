import { privateApi } from "@/lib/axios";
import type { RemoveCategoryResponse } from "@/types/response";

export async function removeCategory(id: string) {
  const { data } = await privateApi.delete<RemoveCategoryResponse>(`/categories/${id}`);
  if (!data?.success) throw new Error("Could not delete the category");
}
