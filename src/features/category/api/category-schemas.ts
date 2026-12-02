import * as z from "zod";

export const categoryNameSchema = z.string().trim().min(1, "Enter a name.")
  .refine((name) => !name.includes("\0"), "Name must not contain null characters.");
