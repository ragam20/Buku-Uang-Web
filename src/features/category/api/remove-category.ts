import { privateApi } from "@/lib/axios";
import type { ApiResponse } from "@/types/response";

export async function removeCategory(id: string) {
  const { data } = await privateApi.delete<ApiResponse<null>>(`/categories/${id}`);
  if (!data?.success) throw new Error("Could not delete the category");
}
