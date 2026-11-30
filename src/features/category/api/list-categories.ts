import * as z from "zod";
import { privateApi } from "@/lib/axios";
import type { CategoryTypesResponse } from "@/types/response";

const categoryTypeSchema = z.enum(["income", "expense"]);
const categoryNameSchema = z.object({ id: z.string(), name: z.string() });
const categoryPageSchema = z.object({
  success: z.literal(true),
  data: z.array(categoryNameSchema.extend({
    children: z.array(categoryNameSchema.extend({ type: categoryTypeSchema })),
  })),
  meta: z.object({
    pagination: z.object({
      page: z.int().positive(),
      limit: z.int().positive(),
      totalItems: z.int().nonnegative(),
      totalPages: z.int().nonnegative(),
      hasNextPage: z.boolean(),
    }),
  }),
});

export type CategoryType = z.infer<typeof categoryTypeSchema>;

export async function listCategories(type: CategoryType, search: string, page: number, signal: AbortSignal) {
  const { data } = await privateApi.get<unknown>("/categories", {
    params: { page, limit: 10, type, search: search || undefined },
    signal,
  });
  const result = categoryPageSchema.parse(data);
  const categories = result.data.flatMap(({ children }) => children
    .filter((category) => category.type === type)
    .map(({ id, name }): CategoryTypesResponse => ({ value: id, label: name })));

  return { categories, pagination: result.meta.pagination };
}
