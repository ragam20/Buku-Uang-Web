import * as z from "zod";
import { privateApi } from "@/lib/axios";
import { categoryTypeSchema } from "./category-schemas";

const categoryTypesSchema = z.object({
  success: z.literal(true),
  data: z.array(z.object({ value: categoryTypeSchema, label: z.string() })),
});

export async function listCategoryTypes(signal: AbortSignal) {
  const { data } = await privateApi.get<unknown>("/categories/types", { signal });
  return categoryTypesSchema.parse(data).data;
}

export const categoryTypesQueryKey = (sessionVersion: number) => ["category-types", sessionVersion] as const;
