import { privateApi } from "@/lib/axios";
import { categoryBreakdownSchema } from "@/types/response";
import type { DateRange } from "../report";

export type CategoryBreakdownType = "income" | "expense";

export async function getCategoryBreakdown(params: DateRange & { type: CategoryBreakdownType }, signal: AbortSignal) {
  const { data } = await privateApi.get<unknown>("/analytics/category-breakdown", { params, signal });
  return categoryBreakdownSchema.parse(data).data;
}
