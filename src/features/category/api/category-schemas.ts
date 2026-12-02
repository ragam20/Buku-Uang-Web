import * as z from "zod";

export const categoryTypeSchema = z.enum(["income", "expense"]);
export type CategoryType = z.infer<typeof categoryTypeSchema>;

export const categoryNameSchema = z.string().trim().min(1, "Enter a name.")
  .refine((name) => !name.includes("\0"), "Name must not contain null characters.");

const categorySchema = z.object({ id: z.uuid(), name: z.string() });

const childCategorySchema = categorySchema.extend({
  parentId: z.uuid(),
  type: categoryTypeSchema,
});

export const categoryFolderSchema = categorySchema.extend({
  parentId: z.null(),
  children: z.array(childCategorySchema),
});

export type CategoryFolder = z.infer<typeof categoryFolderSchema>;
export type CategoryRecord = CategoryFolder | z.infer<typeof childCategorySchema>;
